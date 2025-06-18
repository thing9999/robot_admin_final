import { useState, useRef, useEffect } from "react";
import { decode } from "cbor2";
import {
  MAX_POINTS,
  WS_RECONNECT_INTERVAL,
  DEBOUNCE_MS,
  POINT_SIZE,
  LERP_FACTOR,
  COLORS,
} from "../constants/live-canvas";

const transformPoint = (point: Point, origin: Origin): Point => {
  const yawRad = Number.isFinite(origin.yaw) ? origin.yaw * (Math.PI / 360) : 0;
  const cosTheta = Math.cos(yawRad);
  const sinTheta = Math.sin(yawRad);
  return {
    x: cosTheta * point.x - sinTheta * point.y + origin.x,
    y: sinTheta * point.x + cosTheta * point.y + origin.y,
  };
};

interface Point {
  x: number;
  y: number;
}

export interface WebSocketData {
  type: "submap" | "robot_pose" | "scan" | string;
  data: {
    origin?: Origin;
    points?: Point[];
    x?: number;
    y?: number;
    yaw?: number;
  };
  rear_scan?: Point[];
  front_scan?: Point[];
}

interface Origin {
  x: number;
  y: number;
  yaw: number;
}

export const useWebSocket = (
  url: string,
  maxPoints: number
): {
  submapPoints: Float32Array;
  rearScanPoints: Float32Array;
  frontScanPoints: Float32Array;
  robotPosition: { x: number; y: number; yaw: number };
} => {
  const [submapPoints, setSubmapPoints] = useState<Float32Array>(
    new Float32Array(0)
  );
  const [rearScanPoints, setRearScanPoints] = useState<Float32Array>(
    new Float32Array(0)
  );
  const [frontScanPoints, setFrontScanPoints] = useState<Float32Array>(
    new Float32Array(0)
  );
  const [robotPosition, setRobotPosition] = useState<{
    x: number;
    y: number;
    yaw: number;
  }>({ x: 0, y: 0, yaw: 0 });

  const [sensorState, setSensorState] = useState({});
  const [engineStatus, setEngineStatus] = useState({});
  const [robotStatus, setRobotStatus] = useState({});
  const [robotVelocity, setRobotVelocity] = useState({});
  const [systemStatus, setSystemStatus] = useState({});
  const [globalMap, setGlobalMap] = useState({});

  const wsRef = useRef<WebSocket | null>(null);
  const accumulatedPointsRef = useRef<number[]>([]);
  const accumulatedGlobalPointsRef = useRef<number[]>([]);
  const submapDebounceRef = useRef<number | null>(null);
  const rearScanDebounceRef = useRef<number | null>(null);
  const frontScanDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    // console.log("Memory:", info.memory);
    let reconnectTimeout: number;

    const connect = () => {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ event: "events", data: "Connected" }));
        console.log("Slam: WebSocket 연결됨");
        clearTimeout(reconnectTimeout);
      };

      ws.onmessage = (event) => {
        try {
          let cborData: Uint8Array;
          if (typeof event.data === "string") {
            const hexString = event.data.replace(/\s/g, "");
            cborData = new Uint8Array(
              hexString.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
            );
          } else if (event.data instanceof ArrayBuffer) {
            cborData = new Uint8Array(event.data);
          } else {
            throw new Error("지원되지 않는 데이터 형식 수신");
          }

          const decoded: WebSocketData = decode(cborData);

          if (decoded.type === "submap" && decoded.data.points?.length) {
            console.log("smsmsmsmsmsmsmsmsmsmsmsmsmsm");
            const origin: Origin = {
              x: decoded.data.origin?.x || 0,
              y: decoded.data.origin?.y || 0,
              yaw: decoded.data.origin?.yaw || 0,
            };
            const maxCoord = 5000;
            const validPoints = decoded.data.points.filter(
              (point) =>
                Number.isFinite(point.x) &&
                Number.isFinite(point.y) &&
                Math.abs(point.x) < maxCoord &&
                Math.abs(point.y) < maxCoord
            );
            const points = new Float32Array(
              validPoints
                .map((point) => transformPoint(point, origin))
                .flatMap(({ x, y }) => [
                  Math.min(Math.max(x, -maxCoord), maxCoord),
                  Math.min(Math.max(y, -maxCoord), maxCoord),
                  0,
                ])
                .slice(0, maxPoints * 3)
            );

            if (submapDebounceRef.current) {
              clearTimeout(submapDebounceRef.current);
            }
            console.log(points);
            submapDebounceRef.current = setTimeout(() => {
              if (points.length > 0) {
                accumulatedPointsRef.current.push(...points);
                if (accumulatedPointsRef.current.length > maxPoints * 3) {
                  accumulatedPointsRef.current =
                    accumulatedPointsRef.current.slice(-maxPoints * 3);
                }
                console.log(accumulatedPointsRef.current);
                setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
              } else {
                console.warn("Slam: 필터링 후 유효한 서브맵 포인트 없음");
              }
            }, DEBOUNCE_MS);
          }

          if (decoded.type === "robot_pose") {
            const { x, y, yaw } = decoded.data;
            if (
              Number.isFinite(x) &&
              Number.isFinite(y) &&
              Number.isFinite(yaw)
            ) {
              setRobotPosition({ x, y, yaw });
            } else {
              console.warn(
                "Slam: 유효하지 않은 robot_pose 데이터:",
                decoded.data
              );
            }
          }

          if (
            decoded.type === "scan" &&
            decoded.data.sensor_name === "lidar1"
          ) {
            const validPoints = decoded.data.points.filter(
              (point) =>
                Number.isFinite(point.x) &&
                Number.isFinite(point.y) &&
                Math.abs(point.x) < 5000 &&
                Math.abs(point.y) < 5000
            );
            const points = new Float32Array(
              validPoints
                .flatMap((point) => [point.x, point.y, 0])
                .slice(0, maxPoints * 3)
            );
            if (rearScanDebounceRef.current) {
              clearTimeout(rearScanDebounceRef.current);
            }
            rearScanDebounceRef.current = setTimeout(() => {
              setRearScanPoints(
                points.length > 0 ? points : new Float32Array(0)
              );
              if (points.length === 0) {
                console.warn("Slam: 필터링 후 유효한 후방 스캔 포인트 없음");
              }
            }, DEBOUNCE_MS);
          }

          if (
            decoded.type === "scan" &&
            decoded.data.sensor_name === "lidar2"
          ) {
            const validPoints = decoded.data.points.filter(
              (point) =>
                Number.isFinite(point.x) &&
                Number.isFinite(point.y) &&
                Math.abs(point.x) < 5000 &&
                Math.abs(point.y) < 5000
            );
            const points = new Float32Array(
              validPoints
                .flatMap((point) => [point.x, point.y, 0])
                .slice(0, maxPoints * 3)
            );
            if (frontScanDebounceRef.current) {
              clearTimeout(frontScanDebounceRef.current);
            }
            frontScanDebounceRef.current = setTimeout(() => {
              setFrontScanPoints(
                points.length > 0 ? points : new Float32Array(0)
              );
              if (points.length === 0) {
                console.warn("Slam: 필터링 후 유효한 전방 스캔 포인트 없음");
              }
            }, DEBOUNCE_MS);
          }

          if (decoded.type === "sensors_status") {
            setSensorState(decoded.data);
          }

          if (decoded.type === "engines_status") {
            console.log("eg");
            setEngineStatus(decoded.data);
          }

          if (decoded.type === "robot_velocity") {
            setRobotVelocity(decoded.data);
          }

          if (decoded.type === "robot_status") {
            setRobotStatus(decoded.data);
          }

          if (decoded.type === "system_status") {
            setSystemStatus(decoded.data);
          }

          // if (decoded.type === "map") {
          //   console.log("xx");
          // }

          if (decoded.type === "map" && decoded.data.points?.length) {
            console.log("get map!");
            // const origin = {
            //   x: decoded.data.origin?.x || 0,
            //   y: decoded.data.origin?.y || 0,
            //   yaw: decoded.data.origin?.yaw || 0,
            // };
            // console.log(origin);
            // const points = new Float32Array(
            //   decoded.data.points
            //     .map((point) => transformPoint(point, origin))
            //     .flatMap(({ x, y }) => [x, y, 0])
            // );
            // setGlobalMap(points);
          }
          // setGlobalMap(new Float32Array([...decoded.data.points]));
          // setGlobalMap(new Float32Array([]));
        } catch (error) {
          console.error("Slam: WebSocket 파싱 오류:", error);
        }
      };

      ws.onclose = () => {
        console.log("Slam: WebSocket 연결 끊김, 재연결 시도...");
        wsRef.current = null;
        reconnectTimeout = setTimeout(connect, WS_RECONNECT_INTERVAL);
        accumulatedPointsRef.current = [];
        setSubmapPoints(new Float32Array(0));
        setRearScanPoints(new Float32Array(0));
        setFrontScanPoints(new Float32Array(0));
        setRobotPosition({ x: 0, y: 0, yaw: 0 });
      };

      ws.onerror = (error) => console.error("Slam: WebSocket 오류:", error);
    };

    connect();

    return () => {
      clearTimeout(reconnectTimeout);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (submapDebounceRef.current) clearTimeout(submapDebounceRef.current);
      if (rearScanDebounceRef.current)
        clearTimeout(rearScanDebounceRef.current);
      if (frontScanDebounceRef.current)
        clearTimeout(frontScanDebounceRef.current);
    };
  }, []);

  return {
    submapPoints,
    rearScanPoints,
    frontScanPoints,
    robotPosition,
    robotVelocity,
    sensorState,
    engineStatus,
    systemStatus,
    globalMap,
  };
};

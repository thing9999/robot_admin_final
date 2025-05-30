import React, { useState, useEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { decode } from "cbor2";
import PathDrawing from "./path-drawing";
import { Overlayer } from "./overlayer";
import {
  MAX_POINTS,
  WS_RECONNECT_INTERVAL,
  DEBOUNCE_MS,
  POINT_SIZE,
  LERP_FACTOR,
  COLORS,
} from "./constants/live-canvas";
// 타입 정의
interface Point {
  x: number;
  y: number;
}

interface Origin {
  x: number;
  y: number;
  yaw: number;
}

interface WebSocketData {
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

// 싱글톤 circleTexture
const circleTexture = (() => {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.beginPath();
  context.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
  context.fillStyle = "white";
  context.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
})();

const transformPoint = (point: Point, origin: Origin): Point => {
  const yawRad = Number.isFinite(origin.yaw) ? origin.yaw * (Math.PI / 180) : 0;
  const cosTheta = Math.cos(yawRad);
  const sinTheta = Math.sin(yawRad);
  return {
    x: cosTheta * point.x - sinTheta * point.y + origin.x,
    y: sinTheta * point.x + cosTheta * point.y + origin.y,
  };
};

// WebSocket 커스텀 훅
const useWebSocket = (
  url: string,
  maxPoints: number = MAX_POINTS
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

  const wsRef = useRef<WebSocket | null>(null);
  const accumulatedPointsRef = useRef<number[]>([]);
  const submapDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const rearScanDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const frontScanDebounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout;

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
                  0,
                  Math.min(Math.max(y, -maxCoord), maxCoord),
                ])
                .slice(0, maxPoints * 3)
            );

            if (submapDebounceRef.current) {
              clearTimeout(submapDebounceRef.current);
            }
            submapDebounceRef.current = setTimeout(() => {
              if (points.length > 0) {
                accumulatedPointsRef.current.push(...points);
                if (accumulatedPointsRef.current.length > maxPoints * 3) {
                  accumulatedPointsRef.current =
                    accumulatedPointsRef.current.slice(-maxPoints * 3);
                }
                setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
                console.log(
                  "Slam: 서브맵 포인트 업데이트됨:",
                  points.length / 3
                );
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
                .flatMap((point) => [point.x, 0, point.y])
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
                .flatMap((point) => [point.x, 0, point.y])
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

  return { submapPoints, rearScanPoints, frontScanPoints, robotPosition };
};

function ThreeSetup({
  cameraPosition,
  enabledLayers,
}: {
  cameraPosition: [number, number, number];
  enabledLayers: number[];
}) {
  const { camera } = useThree();
  const orbitControlsRef = useRef<any>(null);

  useEffect(() => {
    camera.layers.disableAll();
    enabledLayers.forEach((layer) => camera.layers.enable(layer));
    const [x, y, z] = cameraPosition;
    if (
      camera.position.x !== x ||
      camera.position.y !== y ||
      camera.position.z !== z
    ) {
      camera.position.set(x, y, z);
      camera.lookAt(0, 0, 0);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.near = 0.1;
        camera.far = 50000;
        camera.updateProjectionMatrix();
      }
      console.log("Slam: 카메라 위치 실제 변경:", cameraPosition);
    }
  }, [camera, cameraPosition]);

  useEffect(() => {
    if (orbitControlsRef.current) {
      orbitControlsRef.current.autoRotate = false;
    }
  }, []);

  return (
    <OrbitControls
      ref={orbitControlsRef}
      enableRotate={false}
      enableZoom={true}
      enablePan={true}
      minDistance={10}
      maxDistance={1000}
      enableDamping={false}
      target={[0, 0, 0]}
      maxPolarAngle={Math.PI / 2}
    />
  );
}

function RobotMarker({
  position,
  yaw,
}: {
  position: { x: number; y: number };
  yaw: number;
}) {
  const { scene } = useThree();
  const arrowRef = useRef<THREE.ArrowHelper | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(new THREE.BufferGeometry());
  const currentPos = useRef(new THREE.Vector2(position.x, position.y));
  const currentYaw = useRef(yaw);

  useEffect(() => {
    if (!arrowRef.current) {
      const dir = new THREE.Vector3(1, 0, 0);
      const origin = new THREE.Vector3(position.x, 0, position.y);
      const length = 1;
      const arrow = new THREE.ArrowHelper(
        dir,
        origin,
        length,
        0xff9933,
        0.5,
        0.5
      );
      arrow.layers.set(1);
      scene.add(arrow);
      arrowRef.current = arrow;
    }

    return () => {
      if (arrowRef.current) {
        scene.remove(arrowRef.current);
      }
      geometryRef.current.dispose();
    };
  }, [scene]);

  useFrame(() => {
    currentPos.current.lerp(
      new THREE.Vector2(position.x, position.y),
      LERP_FACTOR
    );
    const deltaYaw = ((yaw - currentYaw.current + 180) % 360) - 180;
    currentYaw.current += deltaYaw * LERP_FACTOR;
    if (currentYaw.current > 360) currentYaw.current -= 360;
    if (currentYaw.current < 0) currentYaw.current += 360;

    if (arrowRef.current) {
      const dir = new THREE.Vector3(
        Math.cos((currentYaw.current * Math.PI) / 180),
        0,
        Math.sin((currentYaw.current * Math.PI) / 180)
      );
      arrowRef.current.setDirection(dir);
      arrowRef.current.position.set(
        currentPos.current.x,
        0,
        currentPos.current.y
      );
    }

    const points = new Float32Array([
      currentPos.current.x,
      0,
      currentPos.current.y,
    ]);
    geometryRef.current.setAttribute(
      "position",
      new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage)
    );
    geometryRef.current.attributes.position.needsUpdate = true;
    geometryRef.current.computeBoundingSphere();

    if (pointsRef.current) {
      pointsRef.current.geometry = geometryRef.current;
      pointsRef.current.frustumCulled = false;
      pointsRef.current.layers.set(1);
    }
  });

  return (
    <points ref={pointsRef} geometry={geometryRef.current}>
      <pointsMaterial
        color="#ff9933"
        size={1}
        sizeAttenuation
        transparent
        opacity={1.0}
        depthWrite={false}
        depthTest={false}
        map={circleTexture}
        alphaTest={0.5}
      />
    </points>
  );
}

function Particles({
  points,
  pointColor,
  pointSize = POINT_SIZE,
  layer,
}: {
  points: Float32Array;
  pointColor: string;
  pointSize?: number;
  layer: number;
}) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(new THREE.BufferGeometry());

  useEffect(() => {
    const geometry = geometryRef.current;
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage)
    );
    geometry.attributes.position.needsUpdate = true;

    if (pointsRef.current) {
      pointsRef.current.geometry = geometry;
      pointsRef.current.frustumCulled = false;
      pointsRef.current.layers.set(layer);
      console.log(`Slam: 포인트 레이어 ${layer}로 설정됨`);
    }
  }, [points, layer]);

  return (
    <points ref={pointsRef} geometry={geometryRef.current}>
      <pointsMaterial
        color={pointColor}
        size={pointSize}
        sizeAttenuation
        transparent
        opacity={1.0}
        depthWrite={false}
        depthTest={false}
        map={circleTexture}
        alphaTest={0.5}
      />
    </points>
  );
}

function Main() {
  const [pointVisible, setPointVisible] = useState({
    submap: true,
    rear: true,
    front: true,
  });
  const [isPiPActive, setIsPiPActive] = useState(false);
  const [cameraPosition] = useState<[number, number, number]>([0, 500, 0]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const { submapPoints, rearScanPoints, frontScanPoints, robotPosition } =
    useWebSocket("ws://10.231.181.187:8001/ws");

  const enabledLayers = [
    0,
    1,
    ...(pointVisible.rear ? [2] : []),
    ...(pointVisible.front ? [3] : []),
    4,
  ].filter((v, i, a) => a.indexOf(v) === i);

  const togglePiP = async () => {
    if (!canvasRef.current || !videoRef.current) {
      console.error("Slam: 캔버스 또는 비디오 요소가 없음");
      return;
    }
    try {
      if (isPiPActive) {
        await document.exitPictureInPicture();
        setIsPiPActive(false);
        console.log("Slam: PiP 모드 종료");
      } else {
        const stream = canvasRef.current.captureStream(30);
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        await videoRef.current.requestPictureInPicture();
        setIsPiPActive(true);
        console.log("Slam: PiP 모드 시작");
      }
    } catch (error) {
      console.error("Slam: PiP 오류:", error);
    }
  };

  useEffect(() => {
    const video = document.createElement("video");
    video.style.display = "none";
    video.autoplay = true;
    document.body.appendChild(video);
    videoRef.current = video;

    video.addEventListener("enterpictureinpicture", () => {
      setIsPiPActive(true);
      console.log("Slam: PiP 모드 진입");
    });
    video.addEventListener("leavepictureinpicture", () => {
      setIsPiPActive(false);
      console.log("Slam: PiP 모드 종료");
    });

    return () => {
      if (videoRef.current) {
        document.body.removeChild(videoRef.current);
        videoRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "93vh", position: "relative" }}>
      <Overlayer />
      <Canvas
        style={{ background: "black", touchAction: "none" }}
        ref={canvasRef}
      >
        <ambientLight intensity={0.5} />
        <pointLight intensity={1.0} position={[200, 200, 500]} />
        <directionalLight
          intensity={0.5}
          position={[100, 100, 100]}
          color="white"
        />
        <ThreeSetup
          cameraPosition={cameraPosition}
          enabledLayers={enabledLayers}
        />
        <PathDrawing key="path-drawing" isToggle={true} />
        <gridHelper
          args={[5000, 250, 0x303030, 0x303030]}
          rotation={[0, -Math.PI / 2, 0]}
          layers={0}
        />
        {pointVisible.submap && (
          <Particles
            points={submapPoints}
            pointColor={COLORS.submap}
            layer={1}
          />
        )}
        {pointVisible.rear && (
          <Particles
            points={rearScanPoints}
            pointColor={COLORS.rearScan}
            layer={2}
          />
        )}
        {pointVisible.front && (
          <Particles
            points={frontScanPoints}
            pointColor={COLORS.frontScan}
            layer={3}
          />
        )}
        <RobotMarker
          position={{ x: robotPosition.x, y: robotPosition.y }}
          yaw={robotPosition.yaw}
        />
      </Canvas>
    </div>
  );
}

export default Main;

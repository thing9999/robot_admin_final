// index.tsx (또는 Slam.tsx)
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { decode, encode } from "cbor2";
import SimpleCircleDrawing from "./circle-drawing2";
import PathDrawing from "./path-drawing";
import "./global.css";

const PathMenu = ({ isShow = true }: { isShow: boolean }) => {
  return (
    <>
      {isShow && (
        <div
          style={{
            zIndex: "9999",
            position: "fixed",
            top: "170px",
            left: "300px",
          }}
        >
          <button>1</button>
          <button>2</button>
          <button>x</button>
        </div>
      )}
    </>
  );
};

// 상수
const MAX_POINTS = 100000;
const WS_RECONNECT_INTERVAL = 5000;
const DEBOUNCE_MS = 100;
const POINT_SIZE = 0.1;
const LERP_FACTOR = 0.1;
const COLORS = {
  submap: "#66ccff",
  rearScan: "#33ff33",
  frontScan: "#ff3333",
};

const createCircleTexture = () => {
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
};

const transformPoint = (
  point: { x: number; y: number },
  origin: { x: number; y: number; yaw: number }
) => {
  const yawRad = origin.yaw * (Math.PI / 180);
  const cosTheta = Math.cos(yawRad);
  const sinTheta = Math.sin(yawRad);
  return {
    x: cosTheta * point.x - sinTheta * point.y + origin.x,
    y: sinTheta * point.x + cosTheta * point.y + origin.y,
  };
};

const setupWebSocket = (
  onMessage: (data: any) => void,
  onReconnect: () => void,
  wsRef: React.MutableRefObject<WebSocket | null>
) => {
  let reconnectTimeout: NodeJS.Timeout;

  const connect = () => {
    const ws = new WebSocket("ws://10.231.181.187:8001/ws");
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ event: "events", data: "Connected" }));
      console.log("Slam: WebSocket 연결됨");
      clearTimeout(reconnectTimeout);
    };
    ws.onmessage = (event) => {
      try {
        let cborData;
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

        const decoded = decode(cborData);
        onMessage(decoded);
        ws.send(
          JSON.stringify({
            event: "re",
            data: encode({ test: "json", position: [{ x: 0, y: 0 }] }),
          })
        );
      } catch (error) {
        console.error("Slam: WebSocket 파싱 오류:", error);
      }
    };
    ws.onclose = () => {
      console.log("Slam: WebSocket 연결 끊김, 재연결 시도...");
      wsRef.current = null;
      reconnectTimeout = setTimeout(connect, WS_RECONNECT_INTERVAL);
      onReconnect();
    };
    ws.onerror = (error) => console.error("Slam: WebSocket 오류:", error);
  };

  connect();
  return () => {
    // clearTimeout(reconnectTimeout);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };
};

function CameraSetup({
  cameraPosition,
  enabledLayers,
}: {
  cameraPosition: [number, number, number];
  enabledLayers: number[];
}) {
  const { camera } = useThree();
  useEffect(() => {
    camera.layers.disableAll();
    enabledLayers.forEach((layer) => camera.layers.enable(layer));
    camera.position.set(
      cameraPosition[0],
      cameraPosition[1],
      cameraPosition[2]
    );
    camera.lookAt(0, 0, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.near = 0.1;
      camera.far = 50000;
      camera.updateProjectionMatrix();
    }
    console.log("Slam: 카메라 레이어:", enabledLayers);
  }, [camera, cameraPosition, enabledLayers]);
  return null;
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
  const circleTexture = useRef(createCircleTexture());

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
        map={circleTexture.current}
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
  const pointsRef = useRef<THREE.Points>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(new THREE.BufferGeometry());
  const { scene } = useThree();
  const pointCountRef = useRef<number>(0);
  const circleTexture = useRef(createCircleTexture());

  const pointCount = points.length / 3;

  useEffect(() => {
    let geometry = geometryRef.current;
    if (pointCount !== pointCountRef.current || pointCount === 1) {
      geometry = new THREE.BufferGeometry();
    }

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage)
    );

    if (pointCount !== pointCountRef.current || pointCount === 1) {
      geometryRef.current.dispose();
      geometryRef.current = geometry;
      pointCountRef.current = pointCount;
    } else {
      geometry.attributes.position.needsUpdate = true;
    }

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
        map={circleTexture.current}
        alphaTest={0.5}
      />
    </points>
  );
}

function Slam() {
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
  const accumulatedPointsRef = useRef<number[]>([]);
  const submapDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const rearScanDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const frontScanDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const [cameraPosition, setCameraPosition] = useState<
    [number, number, number]
  >([0, 500, 0]);
  const wsRef = useRef<WebSocket | null>(null);
  const [pointVisible, setPointVisible] = useState({
    submap: true,
    rear: true,
    front: true,
  });
  const [isPiPActive, setIsPiPActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const orbitControlsRef = useRef<any>(null);

  const enabledLayers = [
    0, // gridHelper
    1, // robot marker, submapPoints
    ...(pointVisible.rear ? [2] : []),
    ...(pointVisible.front ? [3] : []),
    4, // SimpleCircleDrawing, PathDrawing
  ].filter((v, i, a) => a.indexOf(v) === i);

  useEffect(() => {
    console.log("Slam: WebSocket 초기화, wsRef:", wsRef);
    const handleMessage = (data: any) => {
      if (data.submap?.points?.length && data.submap?.origin) {
        const origin = {
          x: data.submap.origin.x || 0,
          y: data.submap.origin.y || 0,
          yaw: data.submap.origin.yaw || 0,
        };
        const validPoints = data.submap.points.filter(
          (point: { x: number; y: number }) =>
            Number.isFinite(point.x) &&
            Number.isFinite(point.y) &&
            Math.abs(point.x) < 1000 &&
            Math.abs(point.y) < 1000
        );
        const maxCoord = 1000;
        const points = new Float32Array(
          validPoints
            .map((point: { x: number; y: number }) =>
              transformPoint(point, origin)
            )
            .flatMap(({ x, y }) => [
              Math.min(Math.max(x, -maxCoord), maxCoord),
              0,
              Math.min(Math.max(y, -maxCoord), maxCoord),
            ])
            .slice(0, MAX_POINTS * 3)
        );
        if (submapDebounceRef.current) {
          clearTimeout(submapDebounceRef.current);
        }
        submapDebounceRef.current = setTimeout(() => {
          if (points.length > 0) {
            accumulatedPointsRef.current.push(...points);
            setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
            console.log("Slam: 서브맵 포인트 업데이트됨:", points.length / 3);
          } else {
            console.warn("Slam: 필터링 후 유효한 서브맵 포인트 없음");
          }
        }, DEBOUNCE_MS);
      }

      if (
        data.robot &&
        Number.isFinite(data.robot.x) &&
        Number.isFinite(data.robot.y) &&
        Number.isFinite(data.robot.yaw)
      ) {
        setRobotPosition({
          x: data.robot.x,
          y: data.robot.y,
          yaw: data.robot.yaw,
        });
      }

      if (data.rear_scan?.length) {
        const validPoints = data.rear_scan.filter(
          (point: { x: number; y: number }) =>
            Number.isFinite(point.x) &&
            Number.isFinite(point.y) &&
            Math.abs(point.x) < 1000 &&
            Math.abs(point.y) < 1000
        );
        const points = new Float32Array(
          validPoints
            .flatMap((point: { x: number; y: number }) => [point.x, 0, point.y])
            .slice(0, MAX_POINTS * 3)
        );
        if (rearScanDebounceRef.current) {
          clearTimeout(rearScanDebounceRef.current);
        }
        rearScanDebounceRef.current = setTimeout(() => {
          if (points.length > 0) {
            setRearScanPoints(points);
          } else {
            setRearScanPoints(new Float32Array(0));
            console.warn("Slam: 필터링 후 유효한 후방 스캔 포인트 없음");
          }
        }, DEBOUNCE_MS);
      }

      if (data.front_scan?.length) {
        const validPoints = data.front_scan.filter(
          (point: { x: number; y: number }) =>
            Number.isFinite(point.x) &&
            Number.isFinite(point.y) &&
            Math.abs(point.x) < 1000 &&
            Math.abs(point.y) < 1000
        );
        const points = new Float32Array(
          validPoints
            .flatMap((point: { x: number; y: number }) => [point.x, 0, point.y])
            .slice(0, MAX_POINTS * 3)
        );
        if (frontScanDebounceRef.current) {
          clearTimeout(frontScanDebounceRef.current);
        }
        frontScanDebounceRef.current = setTimeout(() => {
          if (points.length > 0) {
            setFrontScanPoints(points);
          } else {
            setFrontScanPoints(new Float32Array(0));
            console.warn("Slam: 필터링 후 유효한 전방 스캔 포인트 없음");
          }
        }, DEBOUNCE_MS);
      }
    };

    const onReconnect = () => {
      setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
      setRearScanPoints(new Float32Array(0));
      setFrontScanPoints(new Float32Array(0));
      setRobotPosition({ x: 0, y: 0, yaw: 0 });
      console.log("Slam: WebSocket 재연결, 스캔 포인트 및 로봇 위치 초기화");
    };

    const cleanup = setupWebSocket(handleMessage, onReconnect, wsRef);
    return () => {
      cleanup();
      if (submapDebounceRef.current) clearTimeout(submapDebounceRef.current);
      if (rearScanDebounceRef.current)
        clearTimeout(rearScanDebounceRef.current);
      if (frontScanDebounceRef.current)
        clearTimeout(frontScanDebounceRef.current);
    };
  }, []);

  // useEffect(() => {
  //   console.log("Slam: 렌더링, wsRef:", wsRef, "wsRef.current:", wsRef.current);
  // }, [wsRef]);

  const setCanvasRef = (canvas: HTMLCanvasElement) => {
    canvasRef.current = canvas;
    console.log(
      "Slam: 캔버스 참조 설정됨, canvasRef.current:",
      canvasRef.current
    );
  };

  const togglePiP = async () => {
    console.log(
      "Slam: togglePiP 호출, canvasRef.current:",
      canvasRef.current,
      "videoRef.current:",
      videoRef.current
    );
    if (!canvasRef.current || !videoRef.current) {
      console.error("Slam: 캔버스 또는 비디오 요소가 없음");
      return;
    }
    try {
      if (isPiPActive) {
        await document.exitPictureInPicture();
        setIsPiPActive(false);
        console.log("Slam: PiP 모드 종료 요청");
      } else {
        const stream = canvasRef.current.captureStream(30);
        videoRef.current.srcObject = stream;
        await videoRef.current
          .play()
          .catch((err) => console.error("Slam: 비디오 재생 오류:", err));
        await videoRef.current.requestPictureInPicture();
        console.log("Slam: PiP 모드 시작 요청");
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
    console.log(
      "Slam: 비디오 요소 생성됨, videoRef.current:",
      videoRef.current
    );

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
      <div
        className="scale-in-center"
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "450px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "45px",
          left: "34px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "300px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "580px",
          left: "234px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div>

      <div
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "300px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "100px",
          right: "20px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "300px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "430px",
          right: "20px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div>
      <PathMenu isShow={false} />
      <Canvas style={{ background: "black" }} ref={setCanvasRef}>
        <ambientLight intensity={0.5} />
        <pointLight intensity={1.0} position={[200, 200, 500]} />
        <directionalLight
          intensity={0.5}
          position={[100, 100, 100]}
          color="white"
        />
        <OrbitControls
          ref={orbitControlsRef}
          enableRotate={false}
          enableZoom={true}
          enablePan={true}
          minDistance={10}
          maxDistance={1000}
          dampingFactor={0.2}
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2}
        />
        <SimpleCircleDrawing yaw={robotPosition.yaw} isToggle={true} />
        <PathDrawing key="path-drawing" />
        <CameraSetup
          cameraPosition={cameraPosition}
          enabledLayers={enabledLayers}
        />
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

      {/* <button
        style={{
          zIndex: "9999",
          position: "fixed",
          background: "#ffffff",
          top: "170px",
          left: "300px",
        }}
        onClick={() =>
          setPointVisible({ ...pointVisible, submap: !pointVisible.submap })
        }
      >
        Submap (Layer 1)
      </button>
      <button
        style={{
          zIndex: "9999",
          position: "fixed",
          background: "#ffffff",
          top: "130px",
          left: "300px",
        }}
        onClick={() =>
          setPointVisible({ ...pointVisible, front: !pointVisible.front })
        }
      >
        Front Scan (Layer 3)
      </button>
      <button
        style={{
          zIndex: "9999",
          position: "fixed",
          background: "#ffffff",
          top: "100px",
          left: "300px",
        }}
        onClick={() =>
          setPointVisible({ ...pointVisible, rear: !pointVisible.rear })
        }
      >
        Rear Scan (Layer 2)
      </button>
      <button
        style={{
          zIndex: "9999",
          position: "fixed",
          background: "#ffffff",
          top: "70px",
          left: "300px",
        }}
        onClick={() => setCameraPosition([0, 500, 0])}
      >
        Reset Camera
      </button>
      <button
        style={{
          zIndex: "9999",
          position: "fixed",
          background: "#ffffff",
          top: "200px",
          left: "300px",
        }}
        onClick={togglePiP}
        disabled={!(canvasRef.current && videoRef.current)}
      >
        {isPiPActive ? "PiP 종료" : "PiP 시작"}
      </button> */}
    </div>
  );
}

export default Slam;

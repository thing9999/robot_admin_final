import React, { useState, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "@react-three/drei";

const MAX_POINTS = 100000;
const WS_RECONNECT_INTERVAL = 5000;
const POINT_SIZE = 0.1;
const DEBOUNCE_MS = 100; // Debounce WebSocket updates
const COLORS = {
  submap: "#66ccff", // Bright sky blue
  rearScan: "#33ff33", // Bright green
  frontScan: "#ff3333", // Bright red
};

// Create circular texture for points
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
  onReconnect: () => void
) => {
  let ws: WebSocket;
  let reconnectTimeout: NodeJS.Timeout;

  const connect = () => {
    ws = new WebSocket("ws://10.231.181.187:8001/ws");
    ws.onopen = () => {
      ws.send(JSON.stringify({ event: "events", data: "Connected" }));
      console.log("WebSocket connected");
      clearTimeout(reconnectTimeout);
    };
    ws.onmessage = (event) => {
      try {
        onMessage(JSON.parse(event.data));
      } catch (error) {
        console.error("WebSocket parse error:", error);
      }
    };
    ws.onclose = () => {
      console.log("WebSocket disconnected, attempting reconnect...");
      reconnectTimeout = setTimeout(connect, WS_RECONNECT_INTERVAL);
      onReconnect();
    };
    ws.onerror = (error) => console.error("WebSocket error:", error);
  };

  connect();
  return () => {
    clearTimeout(reconnectTimeout);
    ws.close();
  };
};

function CameraSetup() {
  const { camera } = useThree();
  useEffect(() => {
    camera.layers.enable(1);
    camera.position.set(0, 500, 0);
    camera.lookAt(0, 0, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.near = 0.2;
      camera.far = 50000;
      camera.updateProjectionMatrix();
    }
  }, [camera]);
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
  const arrowRef = useRef<THREE.ArrowHelper>(null);

  useEffect(() => {
    // Remove previous arrow if it exists
    if (arrowRef.current) {
      scene.remove(arrowRef.current);
    }

    const dir = new THREE.Vector3(
      Math.cos((yaw * Math.PI) / 180),
      0,
      Math.sin((yaw * Math.PI) / 180)
    );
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

    return () => {
      scene.remove(arrow);
    };
  }, [scene, position.x, position.y, yaw]);

  const points = new Float32Array([position.x, 0, position.y]);

  return <Particles points={points} pointColor="#ff9933" pointSize={1} />; // Reduced by 20% from 8
}

function Particles({
  points,
  pointColor,
  pointSize = POINT_SIZE,
}: {
  points: Float32Array;
  pointColor: string;
  pointSize?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(new THREE.BufferGeometry());
  const { camera, scene } = useThree();
  const pointCountRef = useRef<number>(0);
  const clickPosition = useRef(new THREE.Vector3());
  const circleTexture = useRef(createCircleTexture());

  const pointCount = points.length / 3;

  useEffect(() => {
    // Always update geometry to prevent disappearance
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
      pointsRef.current.layers.set(1);
    }
  }, [points]);

  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    scene.add(plane);

    const onMove = (event: PointerEvent) => {
      pointer.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects([plane], false);

      if (intersects.length > 0) {
        clickPosition.current.copy(intersects[0].point).setY(-1);
      }
    };

    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      scene.remove(plane);
    };
  }, [camera, scene]);

  // Render even with a single point to ensure robot marker persists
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
  const robotDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // WebSocket setup with debouncing
  useEffect(() => {
    const handleMessage = (data: any) => {
      // Handle submap data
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
            console.log("Updated submap points:", points.length / 3);
          } else {
            console.warn("No valid submap points after filtering");
          }
        }, DEBOUNCE_MS);
      }

      // Handle robot data
      if (
        data.robot &&
        Number.isFinite(data.robot.x) &&
        Number.isFinite(data.robot.y) &&
        Number.isFinite(data.robot.yaw)
      ) {
        const robotData = {
          x: data.robot.x,
          y: data.robot.y,
          yaw: data.robot.yaw,
        };

        if (robotDebounceRef.current) {
          clearTimeout(robotDebounceRef.current);
        }
        robotDebounceRef.current = setTimeout(() => {
          setRobotPosition(robotData);
          console.log("Updated robot position:", robotData);
        }, DEBOUNCE_MS);
      }

      // Handle rear scan data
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
            console.warn("No valid rear scan points after filtering");
          }
        }, DEBOUNCE_MS);
      }

      // Handle front scan data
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
            console.warn("No valid front scan points after filtering");
          }
        }, DEBOUNCE_MS);
      }
    };

    const onReconnect = () => {
      setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
      setRearScanPoints(new Float32Array(0));
      setFrontScanPoints(new Float32Array(0));
      setRobotPosition({ x: 0, y: 0, yaw: 0 }); // Reset robot position on reconnect
      console.log(
        "WebSocket reconnected, cleared scan points and robot position"
      );
    };

    const cleanup = setupWebSocket(handleMessage, onReconnect);
    return () => {
      cleanup();
      if (submapDebounceRef.current) clearTimeout(submapDebounceRef.current);
      if (rearScanDebounceRef.current)
        clearTimeout(rearScanDebounceRef.current);
      if (frontScanDebounceRef.current)
        clearTimeout(frontScanDebounceRef.current);
      if (robotDebounceRef.current) clearTimeout(robotDebounceRef.current);
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "93vh" }}>
      <Canvas
        style={{ background: "black" }}
        camera={{ position: [0, 0, 0], fov: 60, near: 0.2, far: 10000 }}
      >
        <ambientLight intensity={0.5} />
        <pointLight intensity={1.0} position={[200, 200, 500]} />
        <directionalLight
          intensity={0.5}
          position={[0, 100, 0]}
          color="white"
        />
        <OrbitControls
          enableRotate
          enableZoom
          enablePan
          minDistance={10}
          maxDistance={1000}
          dampingFactor={0.2}
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2}
        />
        <CameraSetup />
        <gridHelper
          args={[500, 40, 0x303030, 0x303030]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Particles points={rearScanPoints} pointColor={COLORS.rearScan} />
        <Particles points={frontScanPoints} pointColor={COLORS.frontScan} />
        <Particles points={submapPoints} pointColor={COLORS.submap} />
        <RobotMarker
          position={{ x: robotPosition.x, y: robotPosition.y }}
          yaw={robotPosition.yaw}
        />
      </Canvas>
    </div>
  );
}

export default Slam;

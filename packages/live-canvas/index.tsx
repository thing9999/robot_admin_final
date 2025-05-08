import React, { useState, useEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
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

// Static submap and robot data from provided JSON
const STATIC_SUBMAP = {
  origin: {
    x: 4.6800313778343625,
    y: 140.5365242794275,
    yaw: 139.17707321164653,
  },
  points: [
    { x: -1.6008813381195068, y: 3.772658348083496 },
    { x: -1.5952335596084595, y: 3.6301448345184 },
  ],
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

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

const fetchSubmap = async (page: number) => {
  try {
    const response = await fetch(`http://localhost:3000/submap?page=${page}`);
    if (!response.ok) return [];
    const data = await response.json();
    if (!data.points?.length || !data.origin?.[0]) return [];

    const origin = {
      x: data.origin[0].x || 0,
      y: data.origin[0].y || 0,
      yaw: data.origin[0].yaw || 0,
    };

    const points = new Float32Array(
      data.points
        .map((point: { x: number; y: number }) => transformPoint(point, origin))
        .flatMap(({ x, y }) => [x, 0, y])
    );

    console.log(`Fetched submap page ${page}: ${points.length / 3} points`);
    return points;
  } catch (error) {
    console.error(`Failed to fetch submap page ${page}:`, error);
    return new Float32Array([0, 0, 0, 50, 0, 50, -50, 0, -50, 100, 0, 100]);
  }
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
    camera.position.set(0, 100, 0);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 60;
      camera.near = 0.2; // Slightly increased to reduce clipping
      camera.far = 10000;
      camera.updateProjectionMatrix();
    }
  }, [camera]);
  return null;
}

function RobotMarker() {
  const { scene } = useThree();
  const arrowRef = useRef<THREE.ArrowHelper>(null);

  useEffect(() => {
    const dir = new THREE.Vector3(
      Math.cos((STATIC_SUBMAP.origin.yaw * Math.PI) / 180),
      0,
      Math.sin((STATIC_SUBMAP.origin.yaw * Math.PI) / 180)
    );
    const origin = new THREE.Vector3(
      STATIC_SUBMAP.origin.x,
      0,
      STATIC_SUBMAP.origin.y
    );
    const length = 7;
    const arrow = new THREE.ArrowHelper(
      dir,
      origin,
      length,
      0xff9933,
      1.5,
      1.5
    );
    arrow.layers.set(1);
    scene.add(arrow);
    arrowRef.current = arrow;

    return () => {
      scene.remove(arrow);
    };
  }, [scene]);

  const points = new Float32Array([
    STATIC_SUBMAP.origin.x,
    0,
    STATIC_SUBMAP.origin.y,
  ]);

  return <Particles points={points} pointColor="#ff9933" pointSize={8} />;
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
    if (pointCount === 0) {
      geometryRef.current.dispose();
      geometryRef.current = new THREE.BufferGeometry();
      pointCountRef.current = 0;
      if (pointsRef.current) {
        pointsRef.current.geometry = geometryRef.current;
      }
      return;
    }

    // Reuse geometry if point count is the same
    let geometry = geometryRef.current;
    if (pointCount !== pointCountRef.current) {
      geometry = new THREE.BufferGeometry();
    }

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(points, 3).setUsage(THREE.DynamicDrawUsage)
    );

    if (pointCount !== pointCountRef.current) {
      geometryRef.current.dispose();
      geometryRef.current = geometry;
      pointCountRef.current = pointCount;
    } else {
      geometry.attributes.position.needsUpdate = true;
    }

    if (pointsRef.current) {
      pointsRef.current.geometry = geometry;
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

  if (pointCount === 0) return null;

  return (
    <points ref={pointsRef} geometry={geometryRef.current}>
      <pointsMaterial
        color={pointColor}
        size={pointSize}
        sizeAttenuation
        transparent
        opacity={1.0}
        depthWrite={false}
        depthTest={false} // Added to prevent flickering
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
  const accumulatedPointsRef = useRef<number[]>([]);
  const rearScanDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const frontScanDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Load submap data and include static points
  useEffect(() => {
    const loadPages = async () => {
      const staticPoints = new Float32Array(
        STATIC_SUBMAP.points
          .map((point) => transformPoint(point, STATIC_SUBMAP.origin))
          .flatMap(({ x, y }) => [x, 0, y])
      );
      accumulatedPointsRef.current.push(...staticPoints);
      setSubmapPoints(new Float32Array(accumulatedPointsRef.current));

      for (let i = 0; i < 2; i++) {
        const newPoints = await fetchSubmap(i);
        if (newPoints.length > 0) {
          accumulatedPointsRef.current.push(...newPoints);
          setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
        }
        await delay(10);
      }
    };
    loadPages();
  }, []);

  // WebSocket setup with debouncing
  useEffect(() => {
    const handleMessage = (data: any) => {
      if (data.rear_scan?.length) {
        const validPoints = data.rear_scan.filter(
          (point: { x: number; y: number }) =>
            Number.isFinite(point.x) &&
            Number.isFinite(point.y) &&
            Math.abs(point.x) < 1000 &&
            Math.abs(point.y) < 1000
        );
        console.log(
          `Received rear_scan: ${data.rear_scan.length} points, valid: ${validPoints.length}`
        );

        const points = new Float32Array(
          validPoints
            .flatMap((point: { x: number; y: number }) => [point.x, 0, point.y])
            .slice(0, MAX_POINTS * 3)
        );
        console.log(`Rear scan points after processing: ${points.length / 3}`);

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

      if (data.front_scan?.length) {
        const validPoints = data.front_scan.filter(
          (point: { x: number; y: number }) =>
            Number.isFinite(point.x) &&
            Number.isFinite(point.y) &&
            Math.abs(point.x) < 1000 &&
            Math.abs(point.y) < 1000
        );
        console.log(
          `Received front_scan: ${data.front_scan.length} points, valid: ${validPoints.length}`
        );

        const points = new Float32Array(
          validPoints
            .flatMap((point: { x: number; y: number }) => [point.x, 0, point.y])
            .slice(0, MAX_POINTS * 3)
        );
        console.log(`Front scan points after processing: ${points.length / 3}`);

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
      setRearScanPoints(new Float32Array(0));
      setFrontScanPoints(new Float32Array(0));
      console.log("WebSocket reconnected, cleared scan points");
    };

    const cleanup = setupWebSocket(handleMessage, onReconnect);
    return () => {
      cleanup();
      if (rearScanDebounceRef.current)
        clearTimeout(rearScanDebounceRef.current);
      if (frontScanDebounceRef.current)
        clearTimeout(frontScanDebounceRef.current);
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "93vh" }}>
      <Canvas
        style={{ background: "black" }}
        camera={{ position: [0, 100, 0], fov: 60, near: 0.2, far: 10000 }}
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
        <Particles points={submapPoints} pointColor={COLORS.submap} />
        <Particles points={rearScanPoints} pointColor={COLORS.rearScan} />
        <Particles points={frontScanPoints} pointColor={COLORS.frontScan} />
        <RobotMarker />
      </Canvas>
    </div>
  );
}

export default Slam;

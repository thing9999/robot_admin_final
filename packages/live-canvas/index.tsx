import React, { useState, useEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls, OrthographicCamera } from "@react-three/drei";

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const transformPoint = (
  point: { x: number; y: number },
  origin: { x: number; y: number; yaw: number }
) => {
  const yaw = origin.yaw * (Math.PI / 180);
  const cosTheta = Math.cos(yaw);
  const sinTheta = Math.sin(yaw);
  const x = cosTheta * point.x - sinTheta * point.y + origin.x;
  const y = sinTheta * point.x + cosTheta * point.y + origin.y;
  return { x, y };
};

const fetchSubmap = async (page: number) => {
  try {
    const response = await fetch(`http://localhost:3000/submap?page=${page}`);
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    const data = await response.json();

    if (data.points && Array.isArray(data.points) && data.origin) {
      const origin = {
        x: data.origin[0]?.x || 0,
        y: data.origin[0]?.y || 0,
        yaw: data.origin[0]?.yaw || 0,
      };

      const newPoints = data.points.flatMap(
        (point: { x: number; y: number }) => {
          const transformed = transformPoint(point, origin);
          return [transformed.x, transformed.y, 0]; // XZ 평면 (Y=0)
        }
      );
      console.log(
        `Fetched submap page ${page}:`,
        newPoints.length / 3,
        "points"
      );
      return newPoints;
    }
    console.warn(`No valid points for page ${page}`);
    return [];
  } catch (error) {
    console.error(`Failed to fetch submap page ${page}:`, error);
    return [];
  }
};

function CameraSetup() {
  const { camera } = useThree();
  useEffect(() => {
    camera.layers.enable(1); // layer 1 활성화
    camera.lookAt(0, 0, 0); // 원래 설정
    camera.updateProjectionMatrix();
    console.log("Camera initialized:", {
      position: camera.position,
      layers: camera.layers,
    });
  }, [camera]);

  return null;
}

function Particles({ points }) {
  const pointsRef = useRef();
  const geometryRef = useRef();
  const { camera, scene } = useThree();
  const [positions, setPositions] = useState(new Float32Array(0));
  const [velocities, setVelocities] = useState(new Float32Array(0));
  const [colors, setColors] = useState(new Float32Array(0));

  // Uniforms
  const gravity = useRef(-0.0098);
  const bounce = useRef(0.8);
  const friction = useRef(0.99);
  const size = useRef(0.12);
  const clickPosition = useRef(new THREE.Vector3());

  // Initialize particles with submap data
  useEffect(() => {
    console.log(points);
    if (points.length > 0) {
      const pointCount = points.length / 3;
      const pos = new Float32Array(points);
      const col = new Float32Array(pointCount * 3);
      const vel = new Float32Array(pointCount * 3);

      for (let i = 0; i < pointCount; i++) {
        col[i * 3] = Math.random();
        col[i * 3 + 1] = Math.random();
        col[i * 3 + 2] = Math.random();

        vel[i * 3] = 0;
        vel[i * 3 + 1] = 0;
        vel[i * 3 + 2] = 0;
      }

      setPositions(pos);
      setColors(col);
      setVelocities(vel);

      if (pointsRef.current) {
        pointsRef.current.layers.set(1); // layer 1
        // console.log("Particles layer set:", pointsRef.current.layers);
      }
      // console.log("Particle positions set:", pointCount, "points");
    } else {
      console.warn("No points provided to Particles");
    }
  }, [points]);

  // Click interaction
  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    scene.add(plane);

    const onMove = (event: any) => {
      pointer.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
      );

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects([plane], false);

      if (intersects.length > 0) {
        const { point } = intersects[0];
        clickPosition.current.copy(point);
        clickPosition.current.y = -1;

        const vel = velocities.slice();
        const pointCount = velocities.length / 3; // pointCount 정의
        for (let i = 0; i < pointCount; i++) {
          const pos = new THREE.Vector3(
            positions[i * 3],
            positions[i * 3 + 1],
            positions[i * 3 + 2]
          );
          const dist = pos.distanceTo(clickPosition.current);
          const direction = pos.sub(clickPosition.current).normalize();
          const distArea = Math.max(0, 6 - dist);
          const power = distArea * 0.01;
          const relativePower = power * (Math.random() * 0.5 + 0.5);

          vel[i * 3] += direction.x * relativePower;
          vel[i * 3 + 1] += direction.y * relativePower;
          vel[i * 3 + 2] += direction.z * relativePower;
        }
        setVelocities(vel);
      }
    };

    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [positions, velocities, camera, scene]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          itemSize={3}
          count={positions.length / 3}
        />
        <bufferAttribute
          attach="attributes-color"
          array={colors}
          itemSize={3}
          count={colors.length / 3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#00ff00"
        size={size.current}
        sizeAttenuation={false}
        transparent={true}
        opacity={1}
        depthTest={true}
        depthWrite={false}
        vertexColors={true}
      />
    </points>
  );
}

function Slam() {
  const [submapPoints, setSubmapPoints] = useState(new Float32Array(0));
  const accumulatedPointsRef = useRef([]);

  // 서브맵 데이터 로드
  useEffect(() => {
    const loadPages = async () => {
      for (let i = 0; i < 2; i++) {
        const newPoints = await fetchSubmap(i);
        if (newPoints.length > 0) {
          accumulatedPointsRef.current.push(...newPoints);
          setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
        }
        await delay(10);
        if (i === 1) {
          console.log("Submap render end");
        }
      }
    };
    loadPages();
  }, []);

  // 서브맵 점 범위 로그
  useEffect(() => {
    // if (submapPoints.length > 0) {
    //   const sampleSize = Math.min(submapPoints.length / 3, 10000);
    //   const sampledPoints = submapPoints.slice(0, sampleSize * 3);
    //   const range = {
    //     minX: Math.min(...sampledPoints.filter((_, i) => i % 3 === 0)),
    //     maxX: Math.max(...sampledPoints.filter((_, i) => i % 3 === 0)),
    //     minY: Math.min(...sampledPoints.filter((_, i) => i % 3 === 1)),
    //     maxY: Math.max(...sampledPoints.filter((_, i) => i % 3 === 1)),
    //     minZ: Math.min(...sampledPoints.filter((_, i) => i % 3 === 2)),
    //     maxZ: Math.max(...sampledPoints.filter((_, i) => i % 3 === 2)),
    //   };
    //   console.log("Submap points range:", range);
    // }
  }, [submapPoints]);

  return (
    <div style={{ width: "100%", height: "93vh" }}>
      <Canvas style={{ background: "black" }}>
        <ambientLight intensity={0.25} />
        <pointLight intensity={0.75} position={[500, 500, 1000]} />
        {/* <OrthographicCamera
          makeDefault
          zoom={1}
          top={1000}
          bottom={-1000}
          left={1000}
          right={-1000}
          near={0.1}
          far={5000}
          position={[0, 200, 0]} // 원래 설정 복원
        /> */}
        <OrbitControls
          enableRotate={false}
          enableZoom={true}
          enablePan={true}
          minZoom={0.01}
          maxZoom={100}
          dampingFactor={0.1}
          target={[0, 0, 0]}
        />
        <CameraSetup />
        <gridHelper
          args={[300, 40, 0x303030, 0x303030]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        <Particles points={submapPoints} />
      </Canvas>
    </div>
  );
}

export default Slam;

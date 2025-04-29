import React, { useState, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Points } from "@react-three/drei";
import * as THREE from "three";

interface PointCloudProps {
  points: Float32Array;
  color?: string;
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function PointCloud({ points, color = "#ff0000" }: PointCloudProps) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);

  useEffect(() => {
    if (geometryRef.current) {
      geometryRef.current.setAttribute(
        "position",
        new THREE.BufferAttribute(points, 3)
      );
      geometryRef.current.attributes.position.needsUpdate = true;
    }
  }, [points]);

  return (
    <points>
      <bufferGeometry ref={geometryRef} />
      <pointsMaterial
        color={color}
        size={2} // 픽셀 단위 크기
        sizeAttenuation={false} // 카메라 거리에 따른 크기 조정 비활성화
        transparent={true} // 투명도 처리
        opacity={1} // 완전 불투명
      />
    </points>
  );
}

function LiveCanvas() {
  const [rearPoints, setRearPoints] = useState<Float32Array>(
    new Float32Array(0)
  );
  const [frontPoints, setFrontPoints] = useState<Float32Array>(
    new Float32Array(0)
  );
  const [submapPoints, setSubmapPoints] = useState<Float32Array>(
    new Float32Array(0)
  );
  const [robotPosition, setRobotPosition] = useState<[number, number, number]>([
    0, 0, 0,
  ]);
  const [currentPage, setCurrentPage] = useState(1);
  const wsRef = useRef<WebSocket | null>(null);
  const accumulatedPointsRef = useRef<number[]>([]);

  // 좌표 변환 함수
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

  useEffect(() => {
    const fetchSubmap = async (page: number) => {
      try {
        const response = await fetch(
          `http://localhost:3000/submap?page=${page}`
        );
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
              return [transformed.x, -transformed.y, 0];
            }
          );

          accumulatedPointsRef.current.push(...newPoints);
          setSubmapPoints(new Float32Array(accumulatedPointsRef.current));
          setCurrentPage(page + 1); // UI 업데이트
          await delay(50); // 500ms 지연
        }
      } catch (error) {
        console.error(`Failed to fetch submap page ${page}:`, error);
      }
    };

    const loadPages = async () => {
      for (let i = 0; i < 230; i++) {
        await fetchSubmap(i);
        if (i === 229) {
          console.log("render end");
        }
      }
    };

    loadPages();
  }, []);

  // WebSocket connection for rear_scan, front_scan, robot
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8001/");
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connection opened");
      ws.send(
        JSON.stringify({ event: "events", data: "Hello from the client!" })
      );
    };

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);

      if (data.rear_scan) {
        const points = new Float32Array(data.rear_scan.length * 3);
        data.rear_scan.forEach((point: { x: number; y: number }, i: number) => {
          const i3 = i * 3;
          points[i3] = point.x;
          points[i3 + 1] = -point.y;
          points[i3 + 2] = 0;
        });
        setRearPoints(points);
      }

      if (data.front_scan) {
        const points = new Float32Array(data.front_scan.length * 3);
        data.front_scan.forEach(
          (point: { x: number; y: number }, i: number) => {
            const i3 = i * 3;
            points[i3] = point.x;
            points[i3 + 1] = -point.y;
            points[i3 + 2] = 0;
          }
        );
        setFrontPoints(points);
      }

      if (data.robot) {
        setRobotPosition([data.robot.x, -data.robot.y, 0]);
      }
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Fetch submap data page by page

  return (
    <div style={{ width: "100%", height: "93vh", position: "relative" }}>
      <Canvas
        camera={{ position: [0, 0, 50], fov: 75, near: 0.01, far: 10000 }} // far 확장
        style={{
          background: "black",
          border: "1px solid white",
        }}
      >
        <OrbitControls
          enableRotate={false}
          enableDamping={false}
          minDistance={10} // 최소 줌 거리
          maxDistance={100} // 최대 줌 거리
        />
        <PointCloud points={rearPoints} color="#ff0000" />
        <PointCloud points={frontPoints} color="#0000ff" />
        <PointCloud points={submapPoints} color="#00ff00" />
        <mesh position={robotPosition}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial color="#b3413c" />
        </mesh>
      </Canvas>

      <div
        style={{
          position: "absolute",
          bottom: "20px",
          left: "20px",
          display: "flex",
          gap: "20px",
          zIndex: 1000,
        }}
      >
        <div
          style={{
            padding: "10px 20px",
            backgroundColor: "rgba(0,0,0,0.7)",
            color: "white",
            borderRadius: "4px",
          }}
        >
          Robot Position: ({robotPosition[0].toFixed(2)},{" "}
          {robotPosition[1].toFixed(2)})
        </div>
        <div
          style={{
            padding: "10px 20px",
            backgroundColor: "rgba(0,0,0,0.7)",
            color: "white",
            borderRadius: "4px",
          }}
        >
          Current Submap Page: {currentPage - 1} / 253
        </div>
      </div>
    </div>
  );
}

export default LiveCanvas;

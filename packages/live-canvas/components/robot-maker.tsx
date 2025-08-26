import * as THREE from "three";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import { LERP_FACTOR } from "../constants/live-canvas";

/**
 * 원형 텍스처를 생성하는 함수
 * 캔버스를 사용하여 원형 모양의 텍스처를 생성합니다.
 * @returns {THREE.CanvasTexture|null} 생성된 원형 텍스처 또는 null
 */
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

/**
 * 로봇 마커 컴포넌트
 * 로봇의 위치와 방향을 3D 공간에 시각적으로 표시합니다.
 * @param {Object} props - 컴포넌트 props
 * @param {Object} props.position - 로봇 위치
 * @param {number} props.position.x - X 좌표
 * @param {number} props.position.y - Y 좌표
 * @param {number} props.yaw - 로봇의 Yaw 각도 (도 단위)
 * @returns {JSX.Element} 로봇 마커 컴포넌트
 */
export function RobotMarker({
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
  const currentYaw = useRef(yaw % 360); // 초기 yaw 정규화

  useEffect(() => {
    if (!arrowRef.current) {
      const dir = new THREE.Vector3(1, 0, 0);
      const origin = new THREE.Vector3(position.x, position.y, 0);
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
    // 위치 보간
    currentPos.current.lerp(
      new THREE.Vector2(position.x, position.y),
      LERP_FACTOR
    );

    // yaw 정규화 (0° ~ 360°)
    const normalizedYaw = ((yaw % 360) + 360) % 360;

    // 최소 각도 차이 계산
    let deltaYaw = normalizedYaw - currentYaw.current;
    if (deltaYaw > 180) deltaYaw -= 360;
    if (deltaYaw < -180) deltaYaw += 360;

    // yaw 보간
    currentYaw.current += deltaYaw * LERP_FACTOR;
    currentYaw.current = ((currentYaw.current % 360) + 360) % 360; // 재정규화

    // 디버깅 로그
    // console.log({
    //   inputYaw: yaw,
    //   normalizedYaw,
    //   currentYaw: currentYaw.current,
    //   deltaYaw,
    // });

    if (arrowRef.current) {
      const dir = new THREE.Vector3(
        Math.cos((currentYaw.current * Math.PI) / 180),
        Math.sin((currentYaw.current * Math.PI) / 180),
        0
      );
      arrowRef.current.setDirection(dir);
      arrowRef.current.position.set(
        currentPos.current.x,
        currentPos.current.y,
        0
      );
    }

    const points = new Float32Array([
      currentPos.current.x,
      currentPos.current.y,
      0,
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

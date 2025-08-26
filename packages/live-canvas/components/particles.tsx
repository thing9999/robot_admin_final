import { useEffect, useRef } from "react";
import * as THREE from "three";
import { POINT_SIZE } from "../constants/live-canvas";

const circleTexture = (() => {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.beginPath();
  context.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
  context.fillStyle = "#ffffff";
  context.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
})();

/**
 * 파티클 시스템 컴포넌트
 * 3D 공간에 점들을 렌더링하는 컴포넌트입니다.
 * @param {Object} props - 컴포넌트 props
 * @param {Float32Array} props.points - 파티클 위치 데이터 (x, y, z 좌표)
 * @param {string} props.pointColor - 파티클 색상
 * @param {number} [props.pointSize=POINT_SIZE] - 파티클 크기
 * @param {number} props.layer - 렌더링 레이어
 * @returns {JSX.Element} 파티클 시스템 컴포넌트
 */
export function Particles({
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
    }
  }, [points, layer]);

  return (
    <points ref={pointsRef} geometry={geometryRef.current}>
      <pointsMaterial
        color={pointColor}
        size={pointSize}
        sizeAttenuation={true}
        transparent={false}
        depthWrite={false}
        depthTest={false}
        map={circleTexture}
      />
    </points>
  );
}

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { POINT_SIZE } from "../constants/live-canvas";
import { circleTexture } from "./circle-texture";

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
        // alphaTest={0.5}
      />
    </points>
  );
}

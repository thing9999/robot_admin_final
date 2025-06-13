import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

export function CanvasBase({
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
      if (camera instanceof THREE.OrthographicCamera) {
        camera.near = 0.1;
        camera.far = 50000;
        camera.updateProjectionMatrix();
      }
      console.log("Slam: 카메라 위치 실제 변경:", cameraPosition);
    }
  }, [camera, cameraPosition]);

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
    />
  );
}

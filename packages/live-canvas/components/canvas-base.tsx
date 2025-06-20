import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CameraPoseAtom } from "../state/camera-action";
import { useAtom } from "jotai";

export function CanvasBase({
  cameraPosition,
  enabledLayers,
}: {
  cameraPosition: [number, number, number];
  enabledLayers: number[];
}) {
  const orbitControlsRef = useRef<any>(null);
  const [cameraPos, setCameraPos] = useAtom(CameraPoseAtom);

  const { scene, camera, gl } = useThree();

  useEffect(() => {
    // camera.layers.disableAll();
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
        camera.near = 10;
        camera.far = 500;
        camera.updateProjectionMatrix();
      }
      console.log("Slam: 카메라 위치 실제 변경:", cameraPosition);
    }
  }, [camera, cameraPosition]);

  useFrame(() => {
    // if (controlsRef.current) {
      const { x, y, z } = camera.position;
      const zoom = camera.zoom;
      const newInfo = {
        position: { x: x.toFixed(2), y: y.toFixed(2), z: z.toFixed(2) },
        zoom: zoom.toFixed(2),
        // panning: { x: targetX.toFixed(2), y: targetY.toFixed(2) },
      };
      console.log(newInfo)
      // 상태 변경 시에만 업데이트
      // setCameraInfo((prev) => {
      //   if (JSON.stringify(prev) !== JSON.stringify(newInfo)) {
      //     return newInfo;
      //   }
      //   return prev;
      // });
    }
  });

  return (
    <OrbitControls
      ref={orbitControlsRef}
      enableRotate={false}
      enableZoom={true}
      enablePan={true}
      minDistance={10}
      maxDistance={500}
      enableDamping={false}
      target={[0, 0, 0]}
    />
  );
}

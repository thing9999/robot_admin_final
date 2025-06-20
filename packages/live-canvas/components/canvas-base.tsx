import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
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
  const { camera } = useThree();
  const orbitControlsRef = useRef<any>(null);
  const [cameraPos, setCameraPos] = useAtom(CameraPoseAtom);

  //다른 컴포넌트에서 카메라 조절시
  useEffect(() => {
    console.log(cameraPos);

    camera.position.set(0, 0, 10);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // camera.lookAt(cameraPos[0], cameraPos[1], cameraPos[2]);
    // camera.updateProjectionMatrix();
  }, [cameraPos]);

  useEffect(() => {
    console.log("sdfsdf");
    console.log(camera.position);
  }, [camera.position]);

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

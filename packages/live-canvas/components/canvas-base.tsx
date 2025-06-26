import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, OrthographicCamera } from "@react-three/drei";
import {
  CameraPoseAtom,
  TrackingModeAtom,
  ZoomLevelAtom,
} from "../state/camera-action";
import { useAtom } from "jotai";

const basePositionZ = 200;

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

  const controlsRef = useRef();
  const [cameraInfo, setCameraInfo] = useState({
    position: { x: 0, y: 0, z: 0 },
    zoom: 0,
    target: { x: 0, y: 0 },
  });

  const [zoomLevel, setZoomLevel] = useAtom(ZoomLevelAtom);
  const [trackingMode, setTrackingMode] = useAtom(TrackingModeAtom);

  // useFrame(() => {
  //   if (orbitControlsRef.current) {
  //     const [targetX, targetY] = cameraPos;
  //     const currentTarget = orbitControlsRef.current.target;
  //     if (currentTarget.x !== targetX || currentTarget.y !== targetY) {
  //       orbitControlsRef.current.target.set(targetX, targetY, basePositionZ);
  //       orbitControlsRef.current.update();
  //     }
  //     if (camera.position.z !== basePositionZ) {
  //       camera.position.z = basePositionZ;
  //       camera.updateProjectionMatrix();
  //     }
  //   }
  // });
  // 초기 카메라 설정
  useEffect(() => {
    console.log(camera.position);
    camera.position.set(cameraPos[0], cameraPos[1], basePositionZ);
    // camera.near = 10;
    // camera.far = 500;
    // camera.zoom = zoomLevel;
    camera.updateProjectionMatrix();
  }, [cameraPos]);

  useEffect(() => {
    camera.zoom = zoomLevel;
    camera.updateProjectionMatrix();
  }, [zoomLevel]);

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
        // camera.near = 10;
        // camera.far = 200;
        camera.updateProjectionMatrix();
      }
      console.log("Slam: 카메라 위치 실제 변경:", cameraPosition);
    }

    // OrbitControls change 이벤트로 변경 감지
    const handleChange = () => {
      console.log(camera.zoom);
      // const { x, y, z } = camera.position;
      // const { x: targetX, y: targetY } = orbitControlsRef.current.target;
      // console.log(
      //   `Camera Changed - Position: x=${x.toFixed(2)}, y=${y.toFixed(2)}, z=${z.toFixed(2)}`
      // );
      // console.log(
      //   `LookAt (Target): x=${targetX.toFixed(2)}, y=${targetY.toFixed(2)}`
      // );
    };
    orbitControlsRef.current.addEventListener("change", handleChange);

    return () => {
      orbitControlsRef.current.removeEventListener("change", handleChange);
    };
  }, [camera, cameraPosition]);

  return (
    <>
      <OrbitControls
        ref={orbitControlsRef}
        enableRotate={false}
        enableZoom={true}
        enablePan={true}
        minDistance={10}
        maxDistance={200}
        enableDamping={false}
        target={[cameraPos[0], cameraPos[1], 0]}
      />
    </>
  );
}

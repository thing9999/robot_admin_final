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
import { MouseCoordAtom, MousePosAtom } from "../state/display";

/**
 * 기본 Z 위치 상수
 * 카메라의 기본 Z축 위치를 정의합니다.
 */
const basePositionZ = 200;

/**
 * 캔버스 기본 컴포넌트
 * 모든 기능의 배경이 되는 컴포넌트
 * @param {Object} props - 컴포넌트 props
 * @param {Array<number>} props.cameraPosition - 카메라 위치 [x, y, z]
 * @param {Array<number>} props.enabledLayers - 활성화된 레이어 배열
 * @returns {JSX.Element} 캔버스 기본 컴포넌트
 */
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
  const [mousePosition, setMousePosition] = useAtom(MousePosAtom);
  const [mosueCoord, setMouseCoord] = useAtom(MouseCoordAtom);

  useEffect(() => {
    /**
     * 마우스 위치를 월드 좌표로 변환하는 함수
     * @param {MouseEvent} event - 마우스 이벤트
     * @returns {THREE.Vector2} 월드 좌표
     */
    const getMousePosition = (event: MouseEvent) => {
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const intersect = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, intersect)) {
        return new THREE.Vector2(intersect.x, intersect.y);
      }
      return new THREE.Vector2(0, 0);
    };

    /**
     * 마우스 이동 이벤트 핸들러
     * @param {MouseEvent} event - 마우스 이벤트
     */
    const handleMouseMove = (event: MouseEvent) => {
      const worldPos = getMousePosition(event);

      setMouseCoord({
        x: worldPos.x.toFixed(2),
        y: worldPos.y.toFixed(2),
      });
      setMousePosition({
        x: event.clientX,
        y: event.clientY,
      });
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    return () => {
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // 초기 카메라 설정
  useEffect(() => {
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
    // const handleChange = () => {
    //   // console.log(camera.zoom);
    //   const { x, y, z } = camera.position;
    //   const { x: targetX, y: targetY } = orbitControlsRef.current.target;
    //   console.log(
    //     `Camera Changed - Position: x=${x.toFixed(2)}, y=${y.toFixed(2)}, z=${z.toFixed(2)}`
    //   );
    //   console.log(
    //     `LookAt (Target): x=${targetX.toFixed(2)}, y=${targetY.toFixed(2)}`
    //   );
    // };
    // orbitControlsRef.current.addEventListener("change", handleChange);

    // return () => {
    //   orbitControlsRef.current.removeEventListener("change", handleChange);
    // };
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

import { useCallback, useEffect, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { InitPoseSWATOM, MovePositionAtom } from "../state/camera-action";
import { useAtom } from "jotai";

/**
 * 포즈 정보 인터페이스
 */
interface PoseInfo {
  x: number;
  y: number;
  yaw: number;
}

/**
 * 초기 포즈 설정 컴포넌트
 * 마우스 드래그를 통해 로봇의 초기 위치와 방향을 설정할 수 있습니다.
 * @param {Object} props - 컴포넌트 props
 * @param {boolean} props.isDrawing - 그리기 모드 여부
 * @param {Function} props.onDrawingEnd - 드래그 종료 콜백 함수
 * @returns {null} 렌더링하지 않음
 */
export default function InintPose({
  onDrawingEnd,
}: {
  isDrawing: boolean;
  onDrawingEnd?: () => void; // 드래그 종료 콜백 추가
}) {
  const { camera, gl } = useThree();

  const lineRef = useRef<THREE.Line | null>(null);
  const circleRef = useRef<THREE.LineLoop | null>(null);
  const scene = useThree((state) => state.scene);

  const isDrawingRef = useRef(false);
  const poseInfo = useRef({ x: 0, y: 0, yaw: 0 });
  const stPoint = useRef({ x: 0, y: 0 });
  const dragStPoint = useRef({ x: 0, y: 0 });
  const [initPoseSW, setInitPoseSW] = useAtom(InitPoseSWATOM);
  const [movePosition, setMovePosition] = useAtom(MovePositionAtom);

  const poseLocation = useRef("");
  useEffect(() => {
    poseLocation.current = location.href;
  }, [initPoseSW]);

  /**
   * 포즈 정보를 서버에 요청하는 함수
   * @param {PoseInfo} poseInfo - 포즈 정보 객체
   */
  const requestPoseInfo = (poseInfo: PoseInfo) => {
    if (poseLocation.current.includes("navi")) {
      try {
        setMovePosition(poseInfo);
      } catch (error) {
        console.log(error);
      }
    } else {
      try {
        fetch(
          `http://${import.meta.env.VITE_SERVER_MQ}/o?o=${JSON.stringify(poseInfo)}`
        );
      } catch (error) {
        console.log(error);
      }
    }
  };

  /**
   * 마우스 좌표를 월드 좌표로 변환하는 함수
   * @param {number} clientX - 클라이언트 X 좌표
   * @param {number} clientY - 클라이언트 Y 좌표
   * @returns {THREE.Vector2} 월드 좌표
   */
  const getWorldPosition = (clientX: number, clientY: number) => {
    const rect = gl.domElement.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1;
    const mouse = new THREE.Vector3(x, y, 0);
    mouse.unproject(camera);
    return new THREE.Vector2(mouse.x, mouse.y);
  };

  /**
   * 마우스 드래그 시작 핸들러
   * @param {MouseEvent} event - 마우스 이벤트
   */
  const handleMouseDown = useCallback((event: MouseEvent) => {
    try {
      console.log(1);
      isDrawingRef.current = true;
      const worldPos = getWorldPosition(event.clientX, event.clientY);
      console.log("start point", worldPos);
      stPoint.current = worldPos;
      //   setCenter(worldPos);
      console.log(
        `Clicked Position - x: ${worldPos.x.toFixed(2)}, y: ${worldPos.y.toFixed(2)}`
      );
    } catch (error) {
      console.log(error);
    }
  }, []);

  /**
   * 마우스 드래그 중 핸들러
   * 선과 원을 그리며 각도를 계산합니다.
   * @param {MouseEvent} event - 마우스 이벤트
   */
  const handleMouseMove = useCallback((event: MouseEvent) => {
    console.log("hmm");
    if (!isDrawingRef.current) return;

    const currentPos = getWorldPosition(event.clientX, event.clientY);
    dragStPoint.current = currentPos;
    // 기존 선 제거
    if (lineRef.current) {
      scene.remove(lineRef.current);
      lineRef.current.geometry.dispose();
    }

    // 새 선 생성
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(stPoint.current.x, stPoint.current.y, 1), // z=1로 설정
      new THREE.Vector3(currentPos.x, currentPos.y, 1),
    ]);
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    lineRef.current = new THREE.Line(lineGeometry, lineMaterial);
    scene.add(lineRef.current);

    // 기존 원 제거
    if (circleRef.current) {
      scene.remove(circleRef.current);
      circleRef.current.geometry.dispose();
    }

    // 새 원 생성
    const radius = currentPos.distanceTo(stPoint.current);
    const segments = 64;
    const geometry = new THREE.CircleGeometry(radius, segments);
    const material = new THREE.MeshBasicMaterial({
      wireframe: false,
      color: 0xff0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });
    circleRef.current = new THREE.Mesh(geometry, material);
    circleRef.current.position.set(stPoint.current.x, stPoint.current.y, 1); // z=1로 설정
    scene.add(circleRef.current);
    // console.log(
    //   `Circle added - Center: (${center.x.toFixed(2)}, ${center.y.toFixed(2)}), Radius: ${radius.toFixed(2)}`
    // );

    // 각도 계산 (라디안 -> 도)

    // console.log(`Line Angle: ${angleDeg.toFixed(2)} degrees`);
  }, []);

  /**
   * 마우스 드래그 종료 핸들러
   * 최종 각도를 계산하고 포즈 정보를 서버에 전송합니다.
   * @param {MouseEvent} event - 마우스 이벤트
   */
  const handleMouseUp = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation();

      if (!isDrawingRef.current) return;

      const currentPos = getWorldPosition(event.clientX, event.clientY);
      const deltaX = currentPos.x - stPoint.current.x;
      const deltaY = currentPos.y - stPoint.current.y;
      const angleRad = Math.atan2(deltaY, deltaX);
      const angleDeg = (angleRad * 180) / Math.PI;

      isDrawingRef.current = false;
      scene.remove(circleRef.current);
      scene.remove(lineRef.current);

      setTimeout(() => {
        setInitPoseSW(false);
        requestPoseInfo({
          ...stPoint.current,
          yaw: Number(angleDeg.toFixed(2)),
        });
      }, 0);
    },
    [setInitPoseSW]
  );

  useEffect(() => {
    if (initPoseSW) {
      gl.domElement.addEventListener("mousedown", handleMouseDown);
      gl.domElement.addEventListener("mousemove", handleMouseMove);
      gl.domElement.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };
  }, [initPoseSW, handleMouseDown, handleMouseMove, handleMouseUp]);

  return null;
}

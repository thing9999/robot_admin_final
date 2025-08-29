import React, { useState, useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RobotMarker } from "./components/robot-maker";
import PathDrawing from "./components/path-drawing";
import { MAX_POINTS, COLORS } from "./constants/live-canvas";
import { useWebSocket } from "./hooks/use-websocket";
import { Particles } from "./components/particles";
import { CanvasBase } from "./components/canvas-base";
import { usePictureInPicture } from "./hooks/use-pip-mode";
import { useAtom } from "jotai";

import { DbMode } from "./components/overlay/db-mode";
import { MapMode } from "./components/overlay/map-mode";
import { RouteMode } from "./components/overlay/route-mode";
import { CameraPoseAtom, TrackingModeAtom } from "./state/camera-action";
import InitPose from "./components/init-pose";
import {
  GlobalRobotPositionAtom,
  MouseCoordAtom,
  MousePosAtom,
  scanDataSWAtom,
} from "./state/display";
import { notification, message, App } from "antd";
import { NaviMode } from "./components/overlay/navi-mode";

const Context = React.createContext({ name: "Default" });

/**
 * 메인 애플리케이션 컴포넌트
 * 3D 캔버스와 오버레이 UI를 포함한 전체 애플리케이션을 렌더링합니다.
 *
 * @param {Object} props - 컴포넌트 props
 * @param {string} props.mode - 애플리케이션 모드 (map, route, navi, db)
 * @returns {JSX.Element} 메인 애플리케이션 컴포넌트
 *
 * @example
 * ```tsx
 * <Main mode="navigation" />
 * ```
 */
function Main({ mode }: { mode: string }) {
  const orbitControlsRef = useRef<any>(null);

  const [cameraPosition] = useState<[number, number, number]>([0, 0, 200]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const {
    submapPoints,
    rearScanPoints,
    frontScanPoints,
    robotPosition,
    sensorState,
    engineStatus,
    systemStatus,
    robotVelocity,
    globalMap,
    responseRouteMap,
    notificaitonMessage,
  } = useWebSocket(`ws://${import.meta.env.VITE_SOCKET_ADDR}/ws`, MAX_POINTS);

  const { isPiPActive, togglePiP } = usePictureInPicture(canvasRef); // 훅 사용
  const [trackingMode, setTrackingMode] = useAtom(TrackingModeAtom);
  const [cameraPose, setCameraPose] = useAtom(CameraPoseAtom);
  const [pointVisible, setPointVisible] = useAtom(scanDataSWAtom);
  const [globalRobotPosition, setRobotPosition] = useAtom(
    GlobalRobotPositionAtom
  );
  const { notification, message } = App.useApp();

  /**
   * 로봇 위치 업데이트 효과
   * 로봇 위치가 변경될 때 전역 상태를 업데이트합니다.
   */
  useEffect(() => {
    if (robotPosition.yaw !== 0) {
      setRobotPosition(robotPosition);
    }
  }, [robotPosition]);

  /**
   * 알림 메시지 처리 효과
   * 웹소켓에서 받은 알림 메시지를 표시합니다.
   */
  useEffect(() => {
    console.log(notificaitonMessage);
    try {
      if (notificaitonMessage.message) {
        notification[notificaitonMessage.attr]({
          message: notificaitonMessage.message,
          description: notificaitonMessage.description,
          placement: "topRight",
        });
      }
    } catch (error) {
      console.log(error);
    }
  }, [notificaitonMessage]);

  /**
   * 활성화된 레이어 배열
   * 현재 표시할 레이어들을 결정합니다.
   */
  const enabledLayers = [
    0,
    1,
    ...(pointVisible.rear ? [2] : []),
    ...(pointVisible.front ? [3] : []),
    4,
  ].filter((v, i, a) => a.indexOf(v) === i);

  /**
   * 마우스 이벤트 핸들러 설정
   * 휠과 클릭 이벤트를 처리합니다.
   */
  useEffect(() => {
    /**
     * 휠 이벤트 핸들러
     * @param {WheelEvent} event - 휠 이벤트
     */
    const handleWheel = (event: WheelEvent) => {
      setMousePosition(null);
    };

    /**
     * 클릭 이벤트 핸들러
     * @param {MouseEvent} event - 마우스 이벤트
     */
    const handleClick = (event: MouseEvent) => {
      if (event.button === 0) {
        setMousePosition(null);
      }
    };

    document.addEventListener("wheel", handleWheel);
    document.addEventListener("mousedown", handleClick);

    // 클린업: 언마운트 시 리스너 제거
    return () => {
      document.removeEventListener("wheel", handleWheel);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  useEffect(() => {
    if (trackingMode) {
      setCameraPose([robotPosition.x, robotPosition.y, cameraPose[2]]);
    }
  }, [robotPosition, trackingMode]);

  const [mousePosition, setMousePosition] = useAtom(MousePosAtom);
  const [mouseCoords, setMaCo] = useAtom(MouseCoordAtom);

  useEffect(() => {
    responseRouteMap;
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <div
        style={{
          display: pointVisible.mousePosition ? "block" : "none",
          position: "absolute",
          top: mousePosition ? mousePosition.y + 10 : 0,
          left: mousePosition ? mousePosition.x + 10 : 0,
          color: "white",
          background: "rgba(0, 0, 0, 0.7)",
          padding: "5px",
          borderRadius: "3px",
          pointerEvents: "none",
          fontSize: "12px",
          zIndex: 1000,
        }}
      >
        x: {mouseCoords.x ? mouseCoords.x : 0} , y:
        {mouseCoords.y ? mouseCoords.y : 0}
      </div>
      <div style={{ position: "absolute", width: "100%", height: "100vh" }}>
        {mode === "db" && (
          <DbMode
            sensorState={sensorState}
            engineStatus={engineStatus}
            systemStatus={systemStatus}
            robotPosition={robotPosition}
            robotVelocity={robotVelocity}
          />
        )}
        {mode === "map" && (
          <MapMode
            sensorState={sensorState}
            engineStatus={engineStatus}
            systemStatus={systemStatus}
            robotPosition={robotPosition}
            robotVelocity={robotVelocity}
          />
        )}
        {mode === "routes" && (
          <RouteMode
            sensorState={sensorState}
            engineStatus={engineStatus}
            systemStatus={systemStatus}
            robotPosition={robotPosition}
            robotVelocity={robotVelocity}
            // responseRouteMap={responseRouteMap}
          />
        )}

        {mode === "navi" && (
          <NaviMode
            sensorState={sensorState}
            engineStatus={engineStatus}
            systemStatus={systemStatus}
            robotPosition={robotPosition}
            robotVelocity={robotVelocity}
          />
        )}
      </div>

      <Canvas
        orthographic
        style={{ background: "black", touchAction: "none" }}
        ref={canvasRef}
      >
        <InitPose isDrawing={true} />

        <CanvasBase
          cameraPosition={cameraPosition}
          enabledLayers={enabledLayers}
        />
        <gridHelper
          args={[1000, 200, 0x303030, 0x303030]}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, -2]}
          layers={0}
        />
        {pointVisible.submap && (
          <Particles
            points={submapPoints}
            pointColor={COLORS.submap}
            layer={1}
            pointSize={2}
          />
        )}
        {pointVisible.submap && (
          <Particles
            points={globalMap}
            pointColor={COLORS.globalMap}
            pointSize={4}
            layer={4}
          />
        )}

        {pointVisible.rear && (
          <Particles
            points={rearScanPoints}
            pointColor={COLORS.rearScan}
            pointSize={4}
            layer={2}
          />
        )}
        {pointVisible.front && (
          <Particles
            points={frontScanPoints}
            pointColor={COLORS.frontScan}
            pointSize={4}
            layer={3}
          />
        )}

        <PathDrawing
          key="path-drawing"
          isToggle={true}
          responseRouteMap={responseRouteMap}
        />

        <RobotMarker
          position={{ x: robotPosition.x, y: robotPosition.y }}
          yaw={robotPosition.yaw}
        />
      </Canvas>
    </div>
  );
}

export default Main;

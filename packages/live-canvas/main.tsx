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
import { MouseCoordAtom, MousePosAtom, scanDataSWAtom } from "./state/display";
import { notification, message, App } from "antd";

const Context = React.createContext({ name: "Default" });

function Main({ mode }: any) {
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

  const { notification, message } = App.useApp();

  const openNotification = () => {
    // message.info("sdf");
  };

  useEffect(() => {
    console.log(notificaitonMessage);
    if (notificaitonMessage) {
      notification[notificaitonMessage.type]({
        message: notificaitonMessage.message,
        description: "설명",
        placement: "topRight",
      });
    }
  }, [notificaitonMessage]);

  const enabledLayers = [
    0,
    1,
    ...(pointVisible.rear ? [2] : []),
    ...(pointVisible.front ? [3] : []),
    4,
  ].filter((v, i, a) => a.indexOf(v) === i);

  useEffect(() => {
    const handleWheel = (event) => {
      setMousePosition(null);
    };

    // 클릭 이벤트 핸들러
    const handleClick = (event) => {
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

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      {/* <button
        style={{
          position: "absolute",
          bottom: 100,
          right: 100,
          width: "100px",
          height: "100px",
          zIndex: "99999999",
        }}
        onClick={() => {
          openNotification();
        }}
      >
        노티 테스트버튼
      </button> */}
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

        <PathDrawing key="path-drawing" isToggle={true} />

        <RobotMarker
          position={{ x: robotPosition.x, y: robotPosition.y }}
          yaw={robotPosition.yaw}
        />
      </Canvas>

      {/* {mousePosition !== null && (
        <div
          style={{
            border: "3px solid #fffff",
            position: "fixed",
            zIndex: 9999,
            left: `${mousePosition.x - 21}px`,
            top: `${mousePosition.y + 20}px`,
          }}
        >
          <button style={{ borderRadius: "50px" }} id="_i">
            I
          </button>
          <button style={{ borderRadius: "50px" }} id="_ii">
            II
          </button>
        </div>
      )} */}
    </div>
  );
}

export default Main;

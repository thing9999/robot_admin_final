import React, { useState, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { RobotMarker } from "./components/robot-maker";
import PathDrawing from "./components/path-drawing";
import { MAX_POINTS, COLORS } from "./constants/live-canvas";
import { useWebSocket } from "./hooks/use-websocket";
import { Particles } from "./components/particles";
import { CanvasBase } from "./components/canvas-base";
import { usePictureInPicture } from "./hooks/use-pip-mode";
import { useAtom } from "jotai";
import { Ipp, MousePositionAtom, SelectedPath } from "./state/path-persist";
import { DbMode } from "./components/overlay/db-mode";
import { MapMode } from "./components/overlay/map-mode";
import { RouteMode } from "./components/overlay/route-mode";

function Main({ env, mode }: any) {
  const [pointVisible, setPointVisible] = useState({
    submap: true,
    rear: true,
    front: true,
  });

  const [cameraPosition] = useState<[number, number, number]>([0, 0, 100]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mousePosition, setMousePosition] = useAtom(MousePositionAtom);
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
  } = useWebSocket(`ws://${env.VITE_SERVER_HOST_ADDR}/ws`, MAX_POINTS);

  const { isPiPActive, togglePiP } = usePictureInPicture(canvasRef); // 훅 사용

  const enabledLayers = [
    0,
    1,
    ...(pointVisible.rear ? [2] : []),
    ...(pointVisible.front ? [3] : []),
    4,
  ].filter((v, i, a) => a.indexOf(v) === i);

  useEffect(() => {
    // const container = containerRef.current;

    // 마우스 휠 이벤트 핸들러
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
    console.log("ssssssssssssssssssssssssssss", submapPoints);
  }, [submapPoints]);

  return (
    <div style={{ width: "100%", height: "93vh", position: "relative" }}>
      {mode === "db" && (
        <DbMode
          sensorState={sensorState}
          engineStatus={engineStatus}
          systemStatus={systemStatus}
          robotPosition={robotPosition}
          robotVelocity={robotVelocity}
        />
      )}
      {mode === "map" && <MapMode />}
      {mode === "routes" && <RouteMode />}
      <Canvas
        orthographic
        style={{ background: "black", touchAction: "none" }}
        ref={canvasRef}
      >
        <CanvasBase
          cameraPosition={cameraPosition}
          enabledLayers={enabledLayers}
        />
        <gridHelper
          args={[1000, 250, 0x303030, 0x303030]}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, -2]}
          layers={0}
        />
        {pointVisible.submap && (
          <Particles
            points={submapPoints}
            pointColor={COLORS.submap}
            layer={1}
          />
        )}

        {/* {globalMap && (
          <Particles
            points={globalMap}
            pointColor={COLORS.globalMap}
            layer={4}
          />
        )} */}

        {pointVisible.rear && (
          <Particles
            points={rearScanPoints}
            pointColor={COLORS.rearScan}
            pointSize={2}
            layer={2}
          />
        )}
        {pointVisible.front && (
          <Particles
            points={frontScanPoints}
            pointColor={COLORS.frontScan}
            pointSize={2}
            layer={3}
          />
        )}
        <PathDrawing key="path-drawing" isToggle={true} />
        <RobotMarker
          position={{ x: robotPosition.x, y: robotPosition.y }}
          yaw={robotPosition.yaw}
        />
      </Canvas>
      {mousePosition !== null && (
        <div
          style={{
            border: "3px solid #fffff",
            position: "fixed",
            zIndex: 99999999999,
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
      )}
    </div>
  );
}

export default Main;

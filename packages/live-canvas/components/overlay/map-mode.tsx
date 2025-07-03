import { memo, useEffect, useRef } from "react";
import { useAtom } from "jotai";
import {
  CameraPoseAtom,
  TrackingModeAtom,
  ZoomLevelAtom,
} from "../../state/camera-action";
import {
  ModeSelector,
  InitPoseCard,
  FileListCard,
  MapSaveCard,
  SensorStateCard,
  ScanSwCard,
  SystemCard,
  AmrStatusCard,
  ControlButtons,
} from "./map-mode/index";

export const MapMode = memo(
  ({
    sensorState,
    engineStatus,
    systemStatus,
    robotPosition,
    robotVelocity,
  }) => {
    const [zoomLevel, setZoomlevel] = useAtom(ZoomLevelAtom);
    const [trackingmode, setTrackingMode] = useAtom(TrackingModeAtom);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

    return (
      <>
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            justifyContent: "start",
            left: "215px",
            top: "100px",
            gap: "10px",
            minWidth: "265px" /* Card 너비(225px) + 패딩(20px*2) */,
            minHeight: "510px" /* Card 높이(60+100+100+120+150+80+gap*5) */,
            zIndex: 50,
          }}
        >
          <ModeSelector />
          <MapSaveCard />
          <SensorStateCard sensorState={sensorState} />
          <ScanSwCard />
        </div>
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            justifyContent: "start",
            right: "15px",
            top: "100px",
            gap: "10px",
            minWidth: "265px" /* Card 너비(225px) + 패딩(20px*2) */,
            minHeight: "510px" /* Card 높이(60+100+100+120+150+80+gap*5) */,
            zIndex: 50,
          }}
        >
          <SystemCard systemStatus={systemStatus} />
          <AmrStatusCard
            robotPosition={robotPosition}
            robotVelocity={robotVelocity}
          />
        </div>
        <ControlButtons />
      </>
    );
  }
);

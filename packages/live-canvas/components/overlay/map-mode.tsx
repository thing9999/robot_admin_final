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
import { ModeSelectorForMaps } from "./map-mode/mode-selector-for-maps";

/**
 * 맵 모드 오버레이 컴포넌트
 * 맵 관련 기능과 시스템 상태를 표시하는 UI를 제공합니다.
 * 맵 저장, 스캔, 센서 상태, 시스템 상태 등을 관리할 수 있습니다.
 * @param {Object} props - 컴포넌트 props
 * @param {Object} props.sensorState - 센서 상태 정보
 * @param {Object} props.engineStatus - 엔진 상태 정보
 * @param {Object} props.systemStatus - 시스템 상태 정보
 * @param {Object} props.robotPosition - 로봇 위치 정보
 * @param {Object} props.robotVelocity - 로봇 속도 정보
 * @returns {JSX.Element} 맵 모드 오버레이 컴포넌트
 */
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
          <ModeSelectorForMaps />
          <MapSaveCard />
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
          <SensorStateCard sensorState={sensorState} />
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

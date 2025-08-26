import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import { Card } from "./card";
import {
  InitPoseSWATOM,
  TrackingModeAtom,
  ZoomLevelAtom,
} from "../../state/camera-action";
import FileListModal from "./modal/file-list-modal";
import {
  AmrStatusCard,
  ControlButtons,
  InitPoseCard,
  SensorStateCard,
  SystemCard,
} from "./map-mode/index";

/**
 * 대쉬보드 모드 오버레이 컴포넌트
 * 대쉬보드 관련 기능과 시스템 상태를 표시하는 UI를 제공합니다.
 * 센서 상태, 시스템 상태, 로봇 상태 등을 모니터링할 수 있습니다.
 * @param {Object} props - 컴포넌트 props
 * @param {Object} props.sensorState - 센서 상태 정보
 * @param {Object} props.systemStatus - 시스템 상태 정보
 * @param {Object} props.robotPosition - 로봇 위치 정보
 * @param {Object} props.robotVelocity - 로봇 속도 정보
 * @returns {JSX.Element} 대쉬보드 모드 오버레이 컴포넌트
 */
export const DbMode = memo(
  ({
    sensorState,

    systemStatus,
    robotPosition,
    robotVelocity,
  }) => {
    const [zoomLevel, setZoomlevel] = useAtom(ZoomLevelAtom);
    const [trackingmode, setTrackingMode] = useAtom(TrackingModeAtom);
    const [initPoseSW, setInitPoseSW] = useAtom(InitPoseSWATOM);

    return (
      <>
        {/* left zone */}
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            left: "215px",
            top: "80px",
            gap: "20px",
          }}
        >
          <Card
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "20px",
              top: "320px",
              left: "215px",
              zIndex: 2,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
              }}
            >
              <FileListModal mode={"pick"} />
            </div>
            <br />
            <InitPoseCard />
          </Card>

          <SensorStateCard />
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

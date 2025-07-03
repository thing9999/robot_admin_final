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

export const DbMode = memo(
  ({
    sensorState,
    engineStatus,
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

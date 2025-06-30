import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import { Card } from "./card";
import {
  CameraPoseAtom,
  InitPoseSWATOM,
  TrackingModeAtom,
  ZoomLevelAtom,
} from "../../state/camera-action";
import FileListModal from "./modal/file-list-modal";

export const DbMode = memo(
  ({
    sensorState,
    engineStatus,
    systemStatus,
    robotPosition,
    robotVelocity,
  }) => {
    const [robotPos, setRobotPos] = useAtom(CameraPoseAtom);
    const [zoomLevel, setZoomlevel] = useAtom(ZoomLevelAtom);
    const [trackingmode, setTrackingMode] = useAtom(TrackingModeAtom);
    const [initPoseSW, setInitPoseSW] = useAtom(InitPoseSWATOM);

    return (
      <>
        <Card
          style={{
            background: "rgba(255, 255, 255)",
            borderRadius: "5px",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            width: "225px",
            height: "200px",
            display: "flex",
            position: "absolute",
            padding: "20px",
            top: "100px",
            left: "215px",
            zIndex: "50",
            flexDirection: "column",
            alignItems: " center ",
          }}
        >
          <button
            onClick={() => {
              setInitPoseSW(!initPoseSW);
            }}
          >
            위치 초기화
          </button>
          <div
            style={{
              height: "50px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {initPoseSW ? (
              <div
                className="loader"
                style={{ height: "20px", width: "20px", display: "block" }}
              ></div>
            ) : (
              ""
            )}
          </div>
          <br />
          <FileListModal />
        </Card>

        <Card
          style={{
            width: "250px",
            height: "150px",
            display: "flex",
            position: "absolute",
            padding: "20px",
            top: "390px",
            left: "215px",
            zIndex: 1,
            flexDirection: "column",
          }}
        >
          <h3>Sensor State</h3>
          LiDAR data : {sensorState?.status?.lidar?.scan ? "true" : "false"}
          /&nbsp;
          {sensorState?.status?.lidar?.rear_scan ? "true" : "false"}
          <br />
          Camera data : {sensorState?.status?.camera ? "true" : "false"} /&nbsp;
          {sensorState?.status?.lidar?.head_camera ? "true" : "false"}
          <br />
          Odometry data : {sensorState?.status?.odometry ? "true" : "false"}
        </Card>

        <Card
          style={{
            border: "1px solid rgba(255, 255, 255, 0.3)",
            width: "225px",
            height: "160px",
            display: "flex",
            padding: "20px",
            top: "45px",
            right: "25px",
            zIndex: 1,
            flexDirection: "column",
          }}
        >
          <h3>System</h3>
          state : {systemStatus?.state} <br />
          hdd : {Number(systemStatus?.hdd).toFixed(2)} %<br />
          cpu : {Number(systemStatus?.cpu).toFixed(2)} %<br />
          ram : {Number(systemStatus?.mem).toFixed(2)} %<br />
        </Card>

        <div
          style={{
            background: "rgba(255, 255, 255, 0.434)",
            borderRadius: "5px",
            boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
            backdropFilter: "blur(1px)",
            WebkitBackdropFilter: "blur(1px)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            width: "225px",
            height: "270px",
            display: "flex",
            position: "absolute",
            padding: "20px",
            top: "215px",
            right: "25px",
            zIndex: "50",
            flexDirection: "column",
          }}
        >
          <h3>AMR status</h3>
          Pose : <br />
          &nbsp;-x:{Number(robotPosition?.x).toFixed(2)}
          <br />
          &nbsp;-y:{Number(robotPosition?.y).toFixed(2)}
          <br />
          &nbsp;-yaw :{Number(robotPosition?.yaw).toFixed(2)}
          <br />
          Velocity :
          <br />
          &nbsp;-x: {Number(robotVelocity.vx).toFixed(2)} <br />
          &nbsp;-y:{Number(robotVelocity.vy).toFixed(2)} <br />
          &nbsp;-yaw:{Number(robotVelocity.vyaw).toFixed(2)}
          <br />
          <div style={{ bottom: 10 }}></div>
        </div>
        <div
          style={{
            width: "150px",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            background: "#ffffff",
            height: "100px",
            display: "flex",
            position: "absolute",
            padding: "20px",
            bottom: "50px",
            left: "50%",
            zIndex: "50",
            flexDirection: "row",
          }}
        >
          <button
            onClick={() => {
              setZoomlevel(zoomLevel * 1.2);
            }}
          >
            +
          </button>
          <button
            onClick={() => {
              setZoomlevel(zoomLevel / 1.2);
            }}
          >
            -
          </button>
          <button
            onClick={() => {
              setTrackingMode(!trackingmode);
            }}
          >
            trackingmode : {trackingmode ? "active" : "deactive"}
          </button>
          <button
            onClick={() => {
              setTrackingMode(true);
              setTimeout(() => {
                setTrackingMode(false);
              });
              // setTrackingMode(false);
            }}
          >
            goto robot
          </button>
        </div>
      </>
    );
  }
);

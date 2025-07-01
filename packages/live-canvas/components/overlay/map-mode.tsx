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
import { Flex, Popconfirm, Radio } from "antd";
import { ScanSw } from "./toolbox/scan-sw";

export const MapMode = memo(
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
    const [mapName, setMapName] = useState("");
    const options = [
      { label: "Localization", value: "Localization" },
      { label: "Mapping", value: "Mapping" },
      { label: "Dropdown", value: "Dropdown" },
    ];

    return (
      <>
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            left: "215px",
            top: "100px",
            gap: "10px",
            minHeight: "500px",
            zIndex: 1,
          }}
        >
          <Card style={{ width: "200px" }}>
            <Flex vertical gap="middle">
              <Radio.Group
                block
                options={options}
                defaultValue="Mapping"
                optionType="button"
                buttonStyle="solid"
              />
            </Flex>
          </Card>
          {/* 위치 초기화 */}
          <Card
            style={{
              width: "225px",
              height: "100px",
              display: "flex",
              // position: "absolute",
              padding: "20px",
              // top: "100px",
              // left: "215px",
              zIndex: 2,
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
            {initPoseSW ? (
              <div
                className="loader"
                style={{ height: "20px", width: "20px", display: "block" }}
              ></div>
            ) : (
              ""
            )}
            <div
              style={{
                height: "50px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            ></div>
            <br />
          </Card>

          <Card
            style={{
              width: "225px",
              height: "100px",
              display: "flex",
              padding: "20px",
              zIndex: 2,
              flexDirection: "column",
              alignItems: "center ",
            }}
          >
            <FileListModal />
          </Card>
          {/* 맵저장 */}
          <Card
            style={{
              width: "225px",
              height: "100px",
              display: "flex",
              // position: "absolute",
              padding: "20px",
              // top: "320px",
              // left: "215px",
              zIndex: 2,
              flexDirection: "column",
              alignItems: " center ",
            }}
          >
            <input
              type="text"
              onChange={(e) => setMapName(e.target.value)}
              placeholder="맵 이름 입력"
            />
            <button
              onClick={() => {
                fetch(
                  `http://${import.meta.env.VITE_SERVER_MQ}/save_map?map=${mapName}`
                );
              }}
            >
              맵 저장
            </button>
          </Card>

          {/* 맵저장 */}
          <Card
            style={{
              width: "225px",
              height: "100px",
              display: "flex",

              padding: "20px",

              zIndex: 2,
              flexDirection: "column",
              alignItems: " center ",
            }}
          >
            <Popconfirm
              placement="top"
              title={"새로 만드시겠습니까?"}
              description={"새로 go?"}
              okText="Yes"
              cancelText="No"
              onConfirm={(e) => {
                fetch(`http://${import.meta.env.VITE_SERVER_MQ}/new_map`);
              }}
            >
              <button onClick={() => {}}>새로만들기</button>
            </Popconfirm>
          </Card>

          <Card
            style={{
              width: "250px",
              height: "150px",
              display: "flex",
              // position: "absolute",
              padding: "20px",
              // top: "550px",
              // left: "215px",
              zIndex: 1,
            }}
          >
            <h3>Sensor State</h3>
            LiDAR data : {sensorState?.status?.lidar?.scan ? "true" : "false"}
            /&nbsp;
            {sensorState?.status?.lidar?.rear_scan ? "true" : "false"}
            <br />
            Camera data : {sensorState?.status?.camera ? "true" : "false"}{" "}
            /&nbsp;
            {sensorState?.status?.lidar?.head_camera ? "true" : "false"}
            <br />
            Odometry data : {sensorState?.status?.odometry ? "true" : "false"}
          </Card>

          <Card style={{ width: "256px" }}>
            <ScanSw />
          </Card>
        </div>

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

        <Card
          style={{
            display: "flex",
            position: "absolute",
            padding: "20px",
            bottom: "50px",
            left: "50%",
            zIndex: "50",
            flexDirection: "row",
            marginLeft: "-80px",
            gap: "15px",
            cursor: "pointer",
          }}
        >
          <div
            onClick={() => {
              setZoomlevel(zoomLevel * 1.2);
            }}
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                stroke="currentColor"
                stroke-linecap="round"
                stroke-width="2"
                d="m21 21-3.5-3.5M10 7v6m-3-3h6m4 0a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
              />
            </svg>
          </div>
          <div
            onClick={() => {
              setZoomlevel(zoomLevel / 1.2);
            }}
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                stroke="currentColor"
                stroke-linecap="round"
                stroke-width="2"
                d="m21 21-3.5-3.5M7 10h6m4 0a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
              />
            </svg>
          </div>
          <div
            onClick={() => {
              setTrackingMode(!trackingmode);
            }}
          >
            {trackingmode ? (
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M5 3a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5Zm0 12a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H5Zm12 0a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-2Zm0-12a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2Z" />
                <path
                  fill-rule="evenodd"
                  d="M10 6.5a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1ZM10 18a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1Zm-4-4a1 1 0 0 1-1-1v-2a1 1 0 1 1 2 0v2a1 1 0 0 1-1 1Zm12 0a1 1 0 0 1-1-1v-2a1 1 0 1 1 2 0v2a1 1 0 0 1-1 1Z"
                  clip-rule="evenodd"
                />
              </svg>
            ) : (
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 6.5h2M11 18h2m-7-5v-2m12 2v-2M5 8h2a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1Zm0 12h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1Zm12 0h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1Zm0-12h2a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1Z"
                />
              </svg>
            )}
          </div>
          <div
            onClick={() => {
              setTrackingMode(true);
              setTimeout(() => {
                setTrackingMode(false);
              });
            }}
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M5 9h4m0 0V5m0 4L4 4m15 5h-4m0 0V5m0 4 5-5M5 15h4m0 0v4m0-4-5 5m15-5h-4m0 0v4m0-4 5 5"
              />
            </svg>
          </div>
        </Card>
      </>
    );
  }
);

import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import {
  PathMenuAtom,
  PathMenuToggle,
  PathListAtom,
  DrawingModeAtom,
} from "../../state/path-persist";
import PathForm from "../path-form";
import { Button } from "antd";

export const RouteMode = memo(() => {
  const [pathData, setPathData] = useAtom(PathListAtom);
  const [pathToggle, setPathToggle] = useAtom(PathMenuToggle);
  const [mode, setMode] = useAtom(DrawingModeAtom);
  const sendDataToServer = async () => {
    const lpoint = localStorage.getItem("route_map_points");
    const ledges = localStorage.getItem("route_map_edges");

    const serverData = {
      data: {
        route_map: {
          graph: {
            nodes: JSON.parse(lpoint),
            edges: JSON.parse(ledges),
          },
        },
      },
      type: "current_route_map",
    };
    console.log(serverData);
    console.log("Sending data to server:", JSON.stringify(serverData, null, 2));
    try {
      // 실제 서버 API 호출로 대체
      await fetch(
        `http://${import.meta.env.VITE_SERVER_MQ}/submap/save?map=${JSON.stringify(serverData.data)}`,
        {
          method: "GET",
        }
      );
    } catch (error) {
      console.error("Failed to send data to server:", error);
    }

    // 서버 전송 후 localStorage 저장
    // saveToLocalStorage();
  };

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
        <Button
          onClick={() => {
            setMode("point");
          }}
        >
          point
        </Button>
        <Button
          onClick={() => {
            setMode("line");
          }}
        >
          line
        </Button>
        <Button
          onClick={() => {
            setMode("select");
          }}
        >
          select
        </Button>
        <Button
          onClick={() => {
            // setMode("select");
          }}
        >
          play
        </Button>
        <Button
          onClick={() => {
            // setMode("select");
          }}
        >
          stop
        </Button>
        <Button
          onClick={() => {
            // setMode("select");
            sendDataToServer();
          }}
        >
          save
        </Button>

        <Button
          onClick={() => {
            // setMode("select");
          }}
        >
          load
        </Button>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#ffffff",
          }}
        >
          {mode}
        </div>
      </div>
      {pathData.length !== 0 && <PathForm data={pathData} />}
    </>
  );
});

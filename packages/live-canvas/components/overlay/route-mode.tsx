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
        <br />
        {/* <Button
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
        </Button> */}
        <Button
          onClick={() => {
            // fetch(`http://${import.meta.env.VITE_SERVER_MQ}/submap/save`);
          }}
        >
          save
        </Button>
        <Button
          onClick={() => {
            fetch(`http://${import.meta.env.VITE_SERVER_MQ}/submap/open`);
          }}
        >
          load
        </Button>
        <Button
          onClick={() => {
            fetch(`http://${import.meta.env.VITE_SERVER_MQ}/submap/new`);
          }}
        >
          new
        </Button>

        <br />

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
      {pathData && pathData.length !== 0 && <PathForm data={pathData} />}
    </>
  );
});

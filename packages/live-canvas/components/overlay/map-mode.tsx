import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import {
  PathMenuAtom,
  PathMenuToggle,
  PathListAtom,
} from "../../state/path-persist";

export const MapMode = memo(() => {
  const [pathData, setPathData] = useAtom(PathListAtom);
  const [pathToggle, setPathToggle] = useAtom(PathMenuToggle);

  return (
    <>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "450px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "90px",
          left: "205px",
          zIndex: "50",
        }}
      >
        <h3>Sensor State</h3>
        맵모드
      </div>
      <div
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "225px",
          height: "300px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "580px",
          left: "205px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div>
    </>
  );
});

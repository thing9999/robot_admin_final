import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import {
  PathMenuAtom,
  PathMenuToggle,
  PathListAtom,
} from "../../state/path-persist";
import PathForm from "../path-form";

export const RouteMode = memo(() => {
  const [pathData, setPathData] = useAtom(PathListAtom);
  const [pathToggle, setPathToggle] = useAtom(PathMenuToggle);

  return (
    <>
      {/* <div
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
        <h3>Pose initialization</h3>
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
      </div> */}

      {/* <div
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
          top: "100px",
          right: "20px",
          zIndex: "50",
        }}
      >
        <h3>Pose initialization</h3>
      </div> */}
      {pathData.length !== 0 && <PathForm data={pathData} />}
      {/* <div
        className="scale-in-center"
        style={{
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          width: "505px",
          height: "300px",
          display: "flex",
          position: "absolute",
          padding: "20px",
          top: "30px",
          right: "20px",
          zIndex: "50",
          flexDirection: "column",
        }}
      >
        <h3>Path dot infomation</h3>
        <pre>
          dot index : 1<br />
          dot pose <br />x : 0<br />y : 0<br />
          dot angle : <br />
        </pre>
        -----------------------------------------------------------------------
        <h3>Path line Infomation</h3>
        <pre>sdf</pre>
      </div> */}
    </>
  );
});

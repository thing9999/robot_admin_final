import { memo, useEffect, useRef, useState } from "react";

import { useAtom } from "jotai";
import {
  PathMenuAtom,
  PathMenuToggle,
  PathListAtom,
  DrawingModeAtom,
  PathNodeAtom,
} from "../../state/path-persist";
import PathForm from "../path-form";
import { Button, Divider, Radio, Select } from "antd";
import { InitPoseSWATOM, MovePositionAtom } from "../../state/camera-action";
import { Card } from "./card";

/**
 * 네비게이션 모드 오버레이 컴포넌트
 * 로봇 네비게이션 제어를 위한 UI를 제공합니다.
 * 이동, 정지, 일시정지, 재개 등의 기능을 포함합니다.
 * @returns {JSX.Element} 네비게이션 모드 오버레이 컴포넌트
 */
export const NaviMode = memo(() => {
  const [pathData, setPathData] = useAtom(PathListAtom);
  const [pathToggle, setPathToggle] = useAtom(PathMenuToggle);
  const [mode, setMode] = useAtom(DrawingModeAtom);
  const [initPoseSW, setInitPoseSW] = useAtom(InitPoseSWATOM);
  const [ward, setWard] = useState("back");
  const [movePosition, setMovePosition] = useAtom(MovePositionAtom);
  const [requestData, setRequestData] = useState();
  const [moveType, setMoveType] = useState("move");
  const [moveNode, setMoveNode] = useAtom(PathNodeAtom);
  /**
   * 네비게이션 액션을 서버에 요청하는 함수
   * @param {string} action - 요청할 액션 (stop_navigation, pause_navigation, resume_navigation 등)
   */
  const requestAction = (action: string) => {
    if (action) {
      try {
        fetch(
          `http://${import.meta.env.VITE_SERVER_MQ}/submap/navi?action=${action}`
        );
      } catch (error) {
        console.log(error);
      }
    }
  };

  useEffect(() => {
    console.log("sdfsdfsdf");
    console.log(moveNode);
  }, [moveNode]);

  /**
   * 특정 위치로 이동을 요청하는 함수
   * 로봇을 지정된 위치와 방향으로 이동시킵니다.
   */
  const reqeustMovePosition = () => {
    fetch(
      `http://${import.meta.env.VITE_SERVER_MQ}/submap/navi_move_position?o=${JSON.stringify(
        {
          pose: movePosition,
          type: moveType,
          direction: ward,
        }
      )}`
    ).then((res) => {
      setMovePosition(null);
      console.log(res);
    });
  };

  const reqeustMoveNode = () => {
    fetch(
      `http://${import.meta.env.VITE_SERVER_MQ}/submap/navi_move?o=${JSON.stringify(
        {
          global_id: moveNode,
          type: moveType,
          direction: ward,
        }
      )}`
    ).then((res) => {
      setMoveNode(null);
      console.log(res);
    });
  };

  return (
    <>
      <div
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          justifyContent: "start",
          left: "50px",
          top: "100px",
          gap: "10px",
          minWidth: "265px" /* Card 너비(225px) + 패딩(20px*2) */,
          minHeight: "510px" /* Card 높이(60+100+100+120+150+80+gap*5) */,
          zIndex: 50,
        }}
      >
        <Button
          onClick={() => {
            // setMode("select");
          }}
        >
          move from node
        </Button>
        <Button
          onClick={() => {
            setInitPoseSW(!initPoseSW);
            // setMode("select");
          }}
        >
          move from position
        </Button>
        <Button
          onClick={() => {
            requestAction("stop_navigation");
          }}
        >
          stop
        </Button>

        <Button
          onClick={() => {
            requestAction("pause_navigation");
          }}
        >
          pause
        </Button>
        <Button
          onClick={() => {
            requestAction("resume_navigation");
          }}
        >
          resume
        </Button>

        <br />
      </div>
      <div
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          justifyContent: "start",
          right: "50px",
          top: "100px",
          gap: "10px",
          minWidth: "265px" /* Card 너비(225px) + 패딩(20px*2) */,
          minHeight: "510px" /* Card 높이(60+100+100+120+150+80+gap*5) */,
          zIndex: 50,
        }}
      >
        {moveNode === null && movePosition && (
          <>
            <Card style={{ width: "100%" }}>
              <h3>Move position</h3>
              <Radio.Group
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                style={{ width: "100%", flexGrow: 1, display: "flex" }}
              >
                <Radio.Button value="backward">backward</Radio.Button>
                <Radio.Button value="forward">forward</Radio.Button>
              </Radio.Group>
              <Divider orientation="left" plain></Divider>
              <Select
                style={{ width: "100%" }}
                defaultValue="move"
                onChange={(e) => {
                  setMoveType(e);
                }}
                options={[
                  { value: "move", label: "move" },
                  { value: "cart", label: "cart" },
                  { value: "station", label: "station" },
                  { value: "flat_cart", label: "flat_cart" },
                  { value: "aruco", label: "aruco" },
                ]}
              />
              <Divider orientation="left" plain></Divider>
              <Button
                onClick={() => {
                  reqeustMovePosition();
                }}
              >
                ok
              </Button>
              <Button
                onClick={() => {
                  setMovePosition(null);
                }}
              >
                cancel
              </Button>
            </Card>
          </>
        )}

        {moveNode && (
          <>
            <Card style={{ width: "100%" }}>
              <h3>Move Node position</h3>

              <div>{moveNode}</div>
              <Divider></Divider>
              <Radio.Group
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                style={{ width: "100%", flexGrow: 1, display: "flex" }}
              >
                <Radio.Button value="backward">backward</Radio.Button>
                <Radio.Button value="forward">forward</Radio.Button>
              </Radio.Group>
              <Divider orientation="left" plain></Divider>
              <Select
                style={{ width: "100%" }}
                defaultValue="move"
                onChange={(e) => {
                  setMoveType(e);
                }}
                options={[
                  { value: "move", label: "move" },
                  { value: "cart", label: "cart" },
                  { value: "station", label: "station" },
                  { value: "flat_cart", label: "flat_cart" },
                  { value: "aruco", label: "aruco" },
                ]}
              />
              <Divider orientation="left" plain></Divider>
              <Button
                onClick={() => {
                  reqeustMoveNode();
                }}
              >
                ok
              </Button>
              <Button
                onClick={() => {
                  setMoveNode(null);
                }}
              >
                cancel
              </Button>
            </Card>
          </>
        )}
      </div>
      {pathData.length !== 0 && <PathForm data={pathData} />}
    </>
  );
});

import { useAtom } from "jotai";
import { InitPoseSWATOM } from "../../../state/camera-action";
import { Card } from "../card";
import { Button } from "antd";

export const InitPoseCard = () => {
  const [initPoseSW, setInitPoseSW] = useAtom(InitPoseSWATOM);

  return (
    <>
      <Button
        onClick={() => setInitPoseSW(!initPoseSW)}
        style={{ width: "100%", padding: "8px" }}
      >
        initialize
      </Button>
      {/* {initPoseSW && (
        <div
          className="loader"
          style={{
            height: "20px",
            width: "20px",
            display: "block",
            margin: "10px auto",
          }}
        ></div>
      )} */}
    </>
  );
};

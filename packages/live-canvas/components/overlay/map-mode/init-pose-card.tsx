import { useAtom } from "jotai";
import { InitPoseSWATOM } from "../../../state/camera-action";
import { Card } from "../card";
import { Button } from "antd";

/**
 * 초기 포즈 카드 컴포넌트
 * 로봇의 초기 포즈를 설정하는 기능을 제공합니다.
 * @returns {JSX.Element} 초기 포즈 카드 컴포넌트
 */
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

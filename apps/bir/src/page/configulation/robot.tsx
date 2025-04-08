import React, { useState, useEffect, useRef } from "react";
import { Stage, Layer, Rect } from "react-konva";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/index";

// Constants
const DEFAULT_STAGE_WIDTH = "66vh";
const DEFAULT_STAGE_HEIGHT = "80vh";
const DEFAULT_STAGE_BACKGROUND = "#FFFFFF";
const ROBOT_SIZE_WIDTH = 350;
const ROBOT_SIZE_HEIGHT = 550;
const ROBOT_POSITION_X = ""; // 사용하지 않으므로 제거 가능
const ROBOT_POSITION_Y = "";

// Custom hook for window size
const useWindowSize = () => {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
};

// vh 단위를 픽셀로 변환하는 함수
const vhToPx = (vh: string): number => {
  const vhValue = parseFloat(vh.replace("vh", ""));
  return (vhValue * window.innerHeight) / 100;
};

export default function Robot() {
  const robotInfo = useSelector(
    (state: RootState) => state.robotInfo.robotData
  );

  const windowSize = useWindowSize();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 초기 Stage 크기 계산
  const initialWidth = vhToPx(DEFAULT_STAGE_WIDTH);
  const initialHeight = vhToPx(DEFAULT_STAGE_HEIGHT);

  /** Stage 크기 제한 두려면 */
  //   const constrainedWidth = Math.max(100, Math.min(5000, initialWidth));
  //   const constrainedHeight = Math.max(100, Math.min(5000, initialHeight));

  // Rect를 중앙에 배치하기 위한 좌표 계산
  const rectX = (initialWidth - ROBOT_SIZE_WIDTH) / 2;
  const rectY = (initialHeight - ROBOT_SIZE_HEIGHT) / 2;

  const [rectPosition, setRectPosition] = useState({ x: rectX, y: rectY });

  useEffect(() => {
    console.log("windowSize ::: ", windowSize);

    if (stageRef.current && containerRef.current) {
      const stage = stageRef.current.getStage();
      const container = containerRef.current;
      const width = container.clientWidth; // 부모 컨테이너의 너비
      const height = vhToPx(DEFAULT_STAGE_HEIGHT); // 높이를 vh로 고정

      // Stage 크기 동적 설정
      stage.width(width);
      stage.height(height);
      // Rect 위치 업데이트
      const newRectX = (width - ROBOT_SIZE_WIDTH) / 2;
      const newRectY = (height - ROBOT_SIZE_HEIGHT) / 2;
      setRectPosition({ x: newRectX, y: newRectY });

      stage.batchDraw();

      console.log("Stage Width ::: ", stage.width());
      console.log("Stage Height ::: ", stage.height());
      console.log("Container Width ::: ", container.clientWidth);
      console.log("Container Height ::: ", container.clientHeight);
    }
  }, [windowSize]);

  useEffect(() => {
    console.log("robot.useEffect.robotInfo ::: ", robotInfo);
  }, [robotInfo]);

  return (
    <div
      ref={containerRef}
      style={{
        width: DEFAULT_STAGE_WIDTH,
        height: DEFAULT_STAGE_HEIGHT,
        background: DEFAULT_STAGE_BACKGROUND,
        boxSizing: "border-box",
      }}
    >
      <Stage ref={stageRef} width={initialWidth} height={initialHeight}>
        <Layer>
          <Rect
            x={rectX} // 중앙 X 좌표
            y={rectY} // 중앙 Y 좌표
            width={ROBOT_SIZE_WIDTH}
            height={ROBOT_SIZE_HEIGHT}
            fill="white"
            stroke="#144FFF"
            strokeWidth={3}
            cornerRadius={10}
          />
        </Layer>
      </Stage>
    </div>
  );
}

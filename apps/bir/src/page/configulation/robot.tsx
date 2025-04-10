import React, { useState, useEffect, useRef } from "react";
import { Stage, Layer, Rect, Circle } from "react-konva";
import { useSelector } from "react-redux";
import { RootState } from "../../store/index";
import Konva from "konva";

// Constants
const DEFAULT_STAGE_WIDTH = "66vh";
const DEFAULT_STAGE_HEIGHT = "80vh";
const DEFAULT_STAGE_BACKGROUND = "#FFFFFF";
const ROBOT_SIZE_WIDTH = 250;
const ROBOT_SIZE_HEIGHT = 450;
const ROBOT_POSITION_X = ""; // 사용하지 않으므로 제거 가능
const ROBOT_POSITION_Y = "";
const CIRCLE_RADIUS = 15;
const CIRCLE_OFFSET = 30;
const DEFAULT_CIRCLE_COLOR = "#607D8B";
const SELECTED_CIRCLE_COLOR = "#FF0000";
const ORIGIN_SHAPE_SCALE = 1;
const CLICKED_SHAPE_SCALE = 1.4;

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

  const focusInfo = useSelector(
    (state: RootState) => state.moduleInfo.moduleData
  );

  const windowSize = useWindowSize();
  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const circleRefs: any = {
    frontLeft: useRef<Konva.Circle>(null),
    frontRight: useRef<Konva.Circle>(null),
    backLeft: useRef<Konva.Circle>(null),
    backRight: useRef<Konva.Circle>(null),
  };

  // 초기 Stage 크기 계산
  const initialWidth = vhToPx(DEFAULT_STAGE_WIDTH);
  const initialHeight = vhToPx(DEFAULT_STAGE_HEIGHT);

  /** Stage 크기 제한 두려면 */
  //   const constrainedWidth = Math.max(100, Math.min(5000, initialWidth));
  //   const constrainedHeight = Math.max(100, Math.min(5000, initialHeight));

  // Rect를 중앙에 배치하기 위한 좌표 계산
  const rectX = (initialWidth - ROBOT_SIZE_WIDTH) / 2;
  const rectY = (initialHeight - ROBOT_SIZE_HEIGHT) / 2;

  // robot 위치 State
  const [rectPosition, setRectPosition] = useState({ x: rectX, y: rectY });
  const [selectedCircle, setSelectedCircle] = useState<number | null>(null);

  // Circle 상태 관리
  const [circleStates, setCircleStates] = useState({
    frontLeft: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    frontRight: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    backLeft: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    backRight: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
  });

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

      // Robot(Rect) 위치 해당 Stage의 센터로 업데이트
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
    console.log("robot.useEffect.focusInfo ::: ", focusInfo);
  }, [robotInfo]);

  const animateCircle = (
    circleNode: Konva.Circle,
    toScale: number,
    fill: string,
    onFinish?: () => void
  ) => {
    const tween = new Konva.Tween({
      node: circleNode,
      scaleX: toScale,
      scaleY: toScale,
      fill: fill,
      duration: 0.3, // 애니메이션 지속 시간 (초)
      easing: Konva.Easings.EaseInOut, // 부드러운 easing 효과
      onFinish: onFinish,
    });
    tween.play();
  };

  const handleCircleClick = (circleIndex: number, circleKey: string) => {
    const circleNode = circleRefs[circleKey].current;
    if (!circleNode) return;

    // 이전에 선택된 Circle이 있다면 원래 상태로 복귀
    if (selectedCircle !== null && selectedCircle !== circleIndex) {
      const prevCircleKey = Object.keys(circleStates)[selectedCircle];
      const prevCircleNode = circleRefs[prevCircleKey].current;
      if (prevCircleNode) {
        animateCircle(prevCircleNode, ORIGIN_SHAPE_SCALE, DEFAULT_CIRCLE_COLOR);
        setCircleStates((prev) => ({
          ...prev,
          [prevCircleKey]: {
            scale: ORIGIN_SHAPE_SCALE,
            fill: DEFAULT_CIRCLE_COLOR,
          },
        }));
      }
    }

    setSelectedCircle(circleIndex);

    // 모든 Circle을 기본 크기로 초기화하고 선택된 Circle만 애니메이션 적용
    const newCircleStates: any = {
      frontLeft: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
      frontRight: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
      backLeft: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
      backRight: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    };

    // 선택된 Circle을 빨간색으로 설정하고 확대 애니메이션
    newCircleStates[circleKey] = {
      scale: CLICKED_SHAPE_SCALE,
      fill: SELECTED_CIRCLE_COLOR,
    };
    setCircleStates(newCircleStates);
    animateCircle(
      circleNode,
      CLICKED_SHAPE_SCALE,
      SELECTED_CIRCLE_COLOR,
      () => {
        // 확대 후 축소 애니메이션 (색상은 유지)
        animateCircle(circleNode, ORIGIN_SHAPE_SCALE, SELECTED_CIRCLE_COLOR);
      }
    );
  };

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
            stroke="#607D8B"
            strokeWidth={3}
            cornerRadius={10}
          />
          {/* 앞 왼쪽 Circle */}
          <Circle
            ref={circleRefs.frontLeft}
            x={rectPosition.x + CIRCLE_OFFSET}
            y={rectPosition.y + CIRCLE_OFFSET}
            radius={CIRCLE_RADIUS}
            fill={circleStates.frontLeft.fill}
            stroke={DEFAULT_CIRCLE_COLOR}
            strokeWidth={2}
            scaleX={circleStates.frontLeft.scale}
            scaleY={circleStates.frontLeft.scale}
            onClick={() => handleCircleClick(0, "frontLeft")}
          />
          <Circle
            ref={circleRefs.frontRight}
            x={rectPosition.x + ROBOT_SIZE_WIDTH - CIRCLE_OFFSET}
            y={rectPosition.y + CIRCLE_OFFSET}
            radius={CIRCLE_RADIUS}
            fill={circleStates.frontRight.fill}
            stroke={DEFAULT_CIRCLE_COLOR}
            strokeWidth={2}
            scaleX={circleStates.frontRight.scale}
            scaleY={circleStates.frontRight.scale}
            onClick={() => handleCircleClick(1, "frontRight")}
          />
          <Circle
            ref={circleRefs.backLeft}
            x={rectPosition.x + CIRCLE_OFFSET}
            y={rectPosition.y + ROBOT_SIZE_HEIGHT - CIRCLE_OFFSET}
            radius={CIRCLE_RADIUS}
            fill={circleStates.backLeft.fill}
            stroke={DEFAULT_CIRCLE_COLOR}
            strokeWidth={2}
            scaleX={circleStates.backLeft.scale}
            scaleY={circleStates.backLeft.scale}
            onClick={() => handleCircleClick(2, "backLeft")}
          />
          <Circle
            ref={circleRefs.backRight}
            x={rectPosition.x + ROBOT_SIZE_WIDTH - CIRCLE_OFFSET}
            y={rectPosition.y + ROBOT_SIZE_HEIGHT - CIRCLE_OFFSET}
            radius={CIRCLE_RADIUS}
            fill={circleStates.backRight.fill}
            stroke={DEFAULT_CIRCLE_COLOR}
            strokeWidth={2}
            scaleX={circleStates.backRight.scale}
            scaleY={circleStates.backRight.scale}
            onClick={() => handleCircleClick(3, "backRight")}
          />
        </Layer>
      </Stage>
    </div>
  );
}

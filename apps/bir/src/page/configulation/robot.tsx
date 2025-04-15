import React, { useState, useEffect, useRef } from "react";
import { Stage, Layer, Rect, Circle } from "react-konva";
import { useSelector } from "react-redux";
import { RootState } from "../../store/index";
import { to2Fix } from "../../util/common";
import Konva from "konva";

// Constants
const DEFAULT_STAGE_WIDTH = "66vh";
const DEFAULT_STAGE_HEIGHT = "80vh";
const DEFAULT_STAGE_RADIUS = "66vh";
const DEFAULT_STAGE_BACKGROUND = "#FFFFFF";
const ROBOT_SIZE_WIDTH = 250; // 사각 로봇 가로 길이
const ROBOT_SIZE_HEIGHT = 400; // 사삭 로봇 세로 길이
const ROBOT_SIZE_RADIUS = 130; // 원형 로봇 지름
const ROBOT_POSITION_X = ""; // 사용하지 않으므로 제거 가능
const ROBOT_POSITION_Y = "";
const CIRCLE_RADIUS = 15; // 원 지름
const CIRCLE_OFFSET = 30;
const CIRCLE_OFFSET1 = 300;
const DEFAULT_CIRCLE_COLOR = "#607D8B";
const SELECTED_CIRCLE_COLOR = "#FF0000";
const ORIGIN_SHAPE_SCALE = 1;
const CLICKED_SHAPE_SCALE = 1.4; // 모듈을 클릭했을 때 커지는 비율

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
    circle1: useRef<Konva.Circle>(null),
    circle2: useRef<Konva.Circle>(null),
    circle3: useRef<Konva.Circle>(null),
    circle4: useRef<Konva.Circle>(null),
  };

  // 초기 Stage 크기 계산
  const initialWidth = vhToPx(DEFAULT_STAGE_WIDTH);
  const initialHeight = vhToPx(DEFAULT_STAGE_HEIGHT);

  /** Stage 크기 제한 두려면 */
  //   const constrainedWidth = Math.max(100, Math.min(5000, initialWidth));
  //   const constrainedHeight = Math.max(100, Math.min(5000, initialHeight));

  // let rectX = 0;
  // let rectY = 0;

  // robot 모양 시작 위치 위치 x, y 좌표 (원형은 중심점, 사각형은 좌측 위 모서리 점)
  const [rectPosition, setRectPosition] = useState({ x: 0, y: 0 });

  // robot 중심점 x, y 좌표
  const [centerPosition, setCenterPosition] = useState({ x: 0, y: 0 });

  const [selectedCircle, setSelectedCircle] = useState<number | null>(null);

  // module 정보
  const [moduleInfoList, setModuleInfoList] = useState<any>([]);

  // robot type
  const [robotType, setRobotType] = useState<string>("");

  // Circle 상태 관리
  const [circleStates, setCircleStates] = useState<any>({
    circle1: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle2: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle3: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle4: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
  });

  const makeRobotShape = (w: any, h: any) => {
    console.log("makeRobotShape ::: 실행");
    // Robot(Rect) 그리기 시작위치
    let newRectX = 0;
    let newRectY = 0;

    // Module 그리기 기준 위치
    let cenRectX = 0;
    let cenRectY = 0;

    const geometryInfo =
      robotInfo.robot.base[`geometry${robotInfo.robot.base.geometry_id + 1}`];

    if (focusInfo.tab == "sensors") {
      if (geometryInfo.type === "circular") {
        newRectX = (w - ROBOT_SIZE_RADIUS) / 1.6;
        newRectY = (h - ROBOT_SIZE_RADIUS) / 1.6;
        cenRectX = (w - ROBOT_SIZE_RADIUS) / 1.6;
        cenRectY = (h - ROBOT_SIZE_RADIUS) / 1.6;
        setRobotType("circular");
      } else if (geometryInfo.type === "rectangular") {
        newRectX = (w - ROBOT_SIZE_WIDTH) / 2;
        newRectY = (h - ROBOT_SIZE_HEIGHT) / 2;
        cenRectX = newRectX + ROBOT_SIZE_WIDTH / 2;
        cenRectY = newRectY + ROBOT_SIZE_HEIGHT / 2;
        setRobotType("rectangular");
      }

      if (focusInfo.module === "lidar") {
        setModuleInfoList(Object.values(robotInfo?.sensors?.lidars || {}));
        console.log(
          "robotInfo?.sensors?.lidars ::: ",
          robotInfo?.sensors?.lidars
        );
      } else if (focusInfo.module == "camera") {
        setModuleInfoList(Object.values(robotInfo?.sensors?.cameras || {}));
        console.log(
          "robotInfo?.sensors?.cameras ::: ",
          robotInfo?.sensors?.cameras
        );
      }
    }
    console.log("newRectX ::: ", newRectX);
    console.log("newRectY ::: ", newRectY);
    setRectPosition({ x: newRectX, y: newRectY });
    setCenterPosition({ x: cenRectX, y: cenRectY });
  };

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

  const changeShapeColor = (circleIndex: number, circleKey: string) => {
    console.log("changeShapeColor :::: 실행");
    console.log("circleKey :::: ", circleKey);
    const circleNode = circleRefs[circleKey].current;
    if (!circleNode) return;

    // 이전에 선택된 Circle이 있다면 원래 상태로 복귀
    if (selectedCircle !== null && selectedCircle !== circleIndex) {
      const prevCircleKey = Object.keys(circleStates)[selectedCircle];
      const prevCircleNode = circleRefs[prevCircleKey].current;
      if (prevCircleNode) {
        animateCircle(prevCircleNode, ORIGIN_SHAPE_SCALE, DEFAULT_CIRCLE_COLOR);
        setCircleStates((prev: any) => ({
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
      circle1: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
      circle2: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
      circle3: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
      circle4: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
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

  useEffect(() => {
    console.log("windowSize ::: ", windowSize);
    console.log("robot.useEffect.robotInfo ::: ", robotInfo);
    console.log("robot.useEffect.focusInfo ::: ", focusInfo);

    if (stageRef.current && containerRef.current) {
      const stage = stageRef.current.getStage();
      const container = containerRef.current;
      const width = container.clientWidth; // 부모 컨테이너의 너비
      const height = vhToPx(DEFAULT_STAGE_HEIGHT); // 높이를 vh로 고정

      // Stage 크기 동적 설정
      stage.width(width);
      stage.height(height);

      // Robot(Rect) 위치 해당 Stage의 센터로 업데이트
      makeRobotShape(width, height);

      stage.batchDraw();

      // 선택된 모듈 크기, 색상 반전 (focusInfo 감지)
      changeShapeColor(focusInfo.index, `circle${focusInfo.index + 1}`);
    }
  }, [windowSize, focusInfo, robotInfo]);

  // useEffect(() => {
  //   console.log("robot.useEffect.robotInfo ::: ", robotInfo);
  //   console.log("robot.useEffect.focusInfo ::: ", focusInfo);
  //   // if (focusInfo.tab === "sensors") {
  //   //   sensorOperating();
  //   // }
  // }, [focusInfo]);

  // const sensorOperating = () => {

  // };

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
          {robotType === "rectangular" && (
            <Rect
              x={rectPosition.x} // 좌측 위 모서리 시작 X 좌표
              y={rectPosition.y} // 좌측 위 모서리 시작 Y 좌표
              width={ROBOT_SIZE_WIDTH}
              height={ROBOT_SIZE_HEIGHT}
              fill="white"
              stroke="#607D8B"
              strokeWidth={3}
              cornerRadius={10}
            />
          )}
          {robotType === "circular" && (
            <Circle
              x={rectPosition.x} // 중앙 X 좌표
              y={rectPosition.y} // 중앙 Y 좌표
              fill="white"
              stroke="#607D8B"
              radius={ROBOT_SIZE_RADIUS}
              strokeWidth={3}
              cornerRadius={10}
            />
          )}
          {moduleInfoList.map((module: any, index: number) => {
            console.log("module ::: ", module);
            console.log("x :::: ", rectPosition.x + module.poseX * 40000);
            console.log("y :::: ", rectPosition.y + module.poseY * 40000);
            // Circle 또는 기타 컴포넌트 렌더링 로직
            const circleKey = `circle${index + 1}`;
            return (
              <Circle
                ref={circleRefs[circleKey]}
                key={index}
                x={centerPosition.x + module.poseX * 150} // 예시: poseX를 사용하여 위치 설정
                y={centerPosition.y + module.poseY * 150} // 예시: poseY를 사용하여 위치 설정
                radius={CIRCLE_RADIUS}
                fill={DEFAULT_CIRCLE_COLOR}
                stroke={DEFAULT_CIRCLE_COLOR}
                strokeWidth={2}
                scaleX={circleStates[circleKey]?.scale || ORIGIN_SHAPE_SCALE} // circleStates에서 scale 값 사용
                scaleY={circleStates[circleKey]?.scale || ORIGIN_SHAPE_SCALE} // circleStates에서 scale 값 사용
                // scaleY={circleStates.frontRight.scale}
              />
            );
          })}
          {/* 앞 왼쪽 Circle */}
          {/* <Circle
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
          /> */}
        </Layer>
      </Stage>
    </div>
  );
}

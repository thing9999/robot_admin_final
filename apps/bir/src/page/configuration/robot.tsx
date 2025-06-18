import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../store/index";
import {
  GEOMETRY_TYPE_CIRCULAR,
  GEOMETRY_TYPE_RECTANGULAR,
} from "../../constants/configuration";
import "./robot.css";

// 상수 정의
const DEFAULT_STAGE_WIDTH = "66vh";
const DEFAULT_STAGE_HEIGHT = "80vh";
const DEFAULT_STAGE_BACKGROUND = "#FFFFFF";
const CIRCLE_RADIUS = 15; // 모듈 원 지름
const RECT_WIDTH = 15;
const RECT_HEIGHT = 30;
const DEFAULT_CIRCLE_COLOR = "#607D8B";
const SELECTED_CIRCLE_COLOR = "#FF0000";
const ORIGIN_SHAPE_SCALE = 1;
const CLICKED_SHAPE_SCALE = 1.4; // 클릭 시 확대 비율
const DEFAULT_STAGE_RATIO = 300; // 로봇과 모듈 위치 계산 비율

// 창 크기 커스텀 훅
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

// vh 단위를 픽셀로 변환
const vhToPx = (vh: string): number => {
  const vhValue = parseFloat(vh.replace("vh", ""));
  return (vhValue * window.innerHeight) / 100;
};

export default function Robot({ activeTabName }: { activeTabName: string }) {
  const robotInfo = useSelector((state: RootState) => state.robotInfo);
  const focusInfo = useSelector((state: RootState) => state.moduleInfo);
  const odomInfo = useSelector((state: RootState) => state.odomInfo);

  // console.log("robotInfo @@@@@@@@@@ ", robotInfo);
  // console.log("focusInfo @@@@@@@@@@ ", focusInfo);
  // console.log("odomInfo @@@@@@@@@@ ", odomInfo);

  // console.log("activeTabName @@@@@@@@@@ ", activeTabName);

  const windowSize = useWindowSize();
  const containerRef = useRef<HTMLDivElement>(null);

  // 로봇 사이즈 계산
  const [robotWidth, setRobotWidth] = useState(0);
  const [robotHeight, setRobotHeigh] = useState(0);
  const [robotRadius, setRobotRadius] = useState(0);

  // 로봇 위치 및 중심점 상태
  const [rectPosition, setRectPosition] = useState({ x: 0, y: 0 });
  const [centerPosition, setCenterPosition] = useState({ x: 0, y: 0 });
  const [selectedCircle, setSelectedCircle] = useState<number | null>(null);
  const [moduleInfoList, setModuleInfoList] = useState<any>([]);
  const [robotType, setRobotType] = useState<string>("");

  // 원 상태 관리 (크기 및 색상)
  const [circleStates, setCircleStates] = useState<any>({
    circle1: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle2: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle3: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle4: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle5: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
    circle6: { scale: ORIGIN_SHAPE_SCALE, fill: DEFAULT_CIRCLE_COLOR },
  });

  const isValidData =
    robotInfo !== undefined &&
    focusInfo !== undefined &&
    robotInfo !== null &&
    focusInfo !== null &&
    Object.keys(robotInfo).length > 0 &&
    Object.keys(focusInfo).length > 0;

  // 로봇 모양 및 모듈 위치 계산
  const makeRobotShape = (w: number, h: number) => {
    let newRectX = 0;
    let newRectY = 0;
    let cenRectX = 0;
    let cenRectY = 0;

    // 메인 geometry 정보
    const geometryInfo: any = robotInfo.robotData?.robot?.base?.geometry1 || {};

    if (
      focusInfo.moduleData.tab === "sensors" ||
      focusInfo.moduleData.tab === "odometry" ||
      focusInfo.moduleData.tab === "vehicle"
    ) {
      if (geometryInfo.type === GEOMETRY_TYPE_CIRCULAR) {
        /** 원형 */
        // 로봇 크기 세팅
        const calculatedRadius = geometryInfo.radius * DEFAULT_STAGE_RATIO;
        setRobotRadius(calculatedRadius);

        // stage내에 로봇이 위치할 x,y 값 추출
        newRectX = (w - calculatedRadius) / 2;
        newRectY = (h - calculatedRadius) / 2;
        // 로봇 중심좌표 추출
        cenRectX = newRectX + calculatedRadius / 2;
        cenRectY = newRectY + calculatedRadius / 2;
        setRobotType(GEOMETRY_TYPE_CIRCULAR);
      } else if (geometryInfo.type === GEOMETRY_TYPE_RECTANGULAR) {
        /** 사각 */
        // 로봇 크기 세팅
        // 로봇 크기 세팅
        const calculatedWidth = geometryInfo.width * DEFAULT_STAGE_RATIO;
        const calculatedHeight = geometryInfo.length * DEFAULT_STAGE_RATIO;
        setRobotWidth(calculatedWidth);
        setRobotHeigh(calculatedHeight);

        // stage 내에 로봇이 위치할 x,y 값 추출 (중심 정렬)
        newRectX = (w - calculatedWidth) / 2;
        newRectY = (h - calculatedHeight) / 2;

        // 로봇 중심좌표 추출
        cenRectX = newRectX + calculatedWidth / 2;
        cenRectY = newRectY + calculatedHeight / 2;
        setRobotType(GEOMETRY_TYPE_RECTANGULAR);
      }

      const sensors = robotInfo.robotData?.sensors;

      if (sensors && typeof sensors === "object") {
        if (focusInfo.moduleData.module === "lidar") {
          // LiDAR와 Camera 데이터 추출
          const lidarsArray: any[] = Object.keys(sensors)
            .filter((key) => key.startsWith("lidar"))
            .map((key) => sensors[key]);

          // Form 필드 구조에 맞게 변환
          const formattedLidarItems = lidarsArray.map((lidar) => ({
            type: lidar.type,
            topic_name: lidar.topic_name,
            frame_id: lidar.frame_id,
            ip_address: lidar.ip_address,
            poseX: lidar.pose.x,
            poseY: lidar.pose.y,
            poseZ: lidar.pose.z,
            poseYaw: lidar.pose.yaw,
            posePitch: lidar.pose.pitch,
            poseRoll: lidar.pose.roll,
          }));
          setModuleInfoList(formattedLidarItems);
        } else if (focusInfo.moduleData.module === "camera") {
          const camerasArray: any[] = Object.keys(sensors)
            .filter((key) => key.startsWith("camera"))
            .map((key) => sensors[key]);
          const formattedCameraItems = camerasArray.map((camera) => ({
            camera_name: camera.camera_name,
            frame_id: camera.frame_id,
            serial_no: camera.serial_no,
            poseX: camera.pose.x,
            poseY: camera.pose.y,
            poseZ: camera.pose.z,
            poseYaw: camera.pose.yaw,
            posePitch: camera.pose.pitch,
            poseRoll: camera.pose.roll,
          }));
          setModuleInfoList(formattedCameraItems);
        } else if (activeTabName == "odometry") {
          let odomArray = [];

          // odomInfo.odomData가 객체이고 wheelItems 배열을 포함하는 경우
          if (
            odomInfo?.odomData &&
            typeof odomInfo.odomData === "object" &&
            Array.isArray(odomInfo.odomData.wheelItems)
          ) {
            odomArray = odomInfo.odomData.wheelItems;
          }
          // odomInfo.odomData 자체가 배열인 경우 (혹시 모를 경우 대비)
          else if (Array.isArray(odomInfo.odomData)) {
            odomArray = odomInfo.odomData;
          }

          const formattedOdomItems = odomArray.map((wheel: any) => ({
            poseX: wheel.X,
            poseY: wheel.Y,
          }));
          setModuleInfoList(formattedOdomItems);
        } else if (activeTabName === "vehicle") {
          setModuleInfoList([]);
        }
      } else {
        // sensors가 유효하지 않을 경우 빈 배열 설정
        setModuleInfoList([]);
      }
    }

    setRectPosition({ x: newRectX, y: newRectY });
    setCenterPosition({ x: cenRectX, y: cenRectY });
  };

  // 원 색상 및 크기 변경 (애니메이션은 CSS로 처리)
  const changeShapeColor = (circleIndex: number, circleKey: string) => {
    // 이전에 선택된 원이 있다면 원래 상태로 되돌리기
    if (selectedCircle !== null && selectedCircle !== circleIndex) {
      const prevCircleKey = `circle${selectedCircle + 1}`;
      setCircleStates((prev: any) => ({
        ...prev,
        [prevCircleKey]: {
          scale: ORIGIN_SHAPE_SCALE,
          fill: DEFAULT_CIRCLE_COLOR,
        },
      }));
    }

    // 현재 선택된 원의 크기를 확대하고 색상 변경
    setCircleStates((prev: any) => ({
      ...prev,
      [circleKey]: {
        scale: CLICKED_SHAPE_SCALE, // 1.4배 확대
        fill: SELECTED_CIRCLE_COLOR, // 빨간색
      },
    }));

    // 0.3초 후에 크기만 원래로 되돌리고 색상은 유지
    setTimeout(() => {
      setCircleStates((prev: any) => ({
        ...prev,
        [circleKey]: {
          scale: ORIGIN_SHAPE_SCALE, // 원래 크기(1)로 복귀
          fill: SELECTED_CIRCLE_COLOR, // 색상은 유지
        },
      }));
    }, 300); // 300ms 후 실행

    setSelectedCircle(circleIndex);
  };

  // 창 크기 및 데이터 변경 시 호출
  useEffect(() => {
    if (containerRef.current && isValidData) {
      const width = containerRef.current.clientWidth;
      const height = vhToPx(DEFAULT_STAGE_HEIGHT);

      makeRobotShape(width, height);

      // 선택된 모듈 반영
      if (focusInfo.moduleData.index !== undefined) {
        changeShapeColor(
          focusInfo.moduleData.index,
          `circle${focusInfo.moduleData.index + 1}`
        );
      }
    }
  }, [focusInfo, robotInfo, odomInfo, windowSize]);

  // 데이터가 유효하지 않을 경우 빈 div 반환
  // if (!isValidData) {
  //   return <div></div>;
  // }

  const isValidPosition =
    rectPosition.x !== 0 &&
    rectPosition.y !== 0 &&
    (robotWidth !== 0 || robotRadius !== 0);

  return activeTabName === "sensors" ||
    activeTabName === "odometry" ||
    activeTabName === "vehicle" ? (
    <div
      ref={containerRef}
      style={{
        width: DEFAULT_STAGE_WIDTH,
        height: DEFAULT_STAGE_HEIGHT,
        background: DEFAULT_STAGE_BACKGROUND,
        position: "fixed", // 플로팅을 위해 fixed로 변경
        top: "180px", // 화면 상단에서 20px 떨어짐 (원하는 값으로 조정)
        left: "1160px", // 화면 우측에서 20px 떨어짐 (원하는 값으로 조정)
        zIndex: 1000, // 다른 요소 위에 표시되도록 z-index 설정
        overflow: "hidden",
        // boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)", // 시각적 효과를 위한 그림자 (선택 사항)
      }}
    >
      {isValidPosition && robotType === "rectangular" && (
        <div
          className="robot-rect"
          style={{
            left: rectPosition.x,
            top: rectPosition.y,
            width: robotWidth,
            height: robotHeight,
          }}
        />
      )}
      {isValidPosition && robotType === "circular" && (
        <div
          className="robot-circle"
          style={{
            left: rectPosition.x,
            top: rectPosition.y,
            width: robotRadius,
            height: robotRadius,
          }}
        />
      )}
      {/* 모듈 원들 */}
      {activeTabName === "sensors" &&
        moduleInfoList.map((module: any, index: number) => {
          const circleKey = `circle${index + 1}`;
          const scale = circleStates[circleKey]?.scale || ORIGIN_SHAPE_SCALE;
          const fill = circleStates[circleKey]?.fill || DEFAULT_CIRCLE_COLOR;

          return (
            <div
              key={index}
              className="module-circle"
              style={{
                left:
                  centerPosition.x +
                  module.poseY * DEFAULT_STAGE_RATIO -
                  CIRCLE_RADIUS,
                bottom:
                  centerPosition.y +
                  module.poseX * DEFAULT_STAGE_RATIO -
                  CIRCLE_RADIUS,
                width: CIRCLE_RADIUS * 2,
                height: CIRCLE_RADIUS * 2,
                backgroundColor: fill,
                transform: `scale(${scale})`,
              }}
            />
          );
        })}
      {/* 모듈 사각들 */}
      {activeTabName === "odometry" &&
        moduleInfoList.map((module: any, index: number) => {
          const circleKey = `circle${index + 1}`;
          const scale = circleStates[circleKey]?.scale || ORIGIN_SHAPE_SCALE;
          const fill = circleStates[circleKey]?.fill || DEFAULT_CIRCLE_COLOR;

          return (
            <div
              key={index}
              className="module-rectangle"
              style={{
                left:
                  centerPosition.x +
                  module.poseY * DEFAULT_STAGE_RATIO -
                  CIRCLE_RADIUS,
                bottom:
                  centerPosition.y +
                  module.poseX * DEFAULT_STAGE_RATIO -
                  CIRCLE_RADIUS,
                width: RECT_WIDTH * 2,
                height: RECT_HEIGHT * 2,
                backgroundColor: fill,
                transform: `scale(${scale})`,
              }}
            />
          );
        })}
    </div>
  ) : (
    <div></div>
  );
}

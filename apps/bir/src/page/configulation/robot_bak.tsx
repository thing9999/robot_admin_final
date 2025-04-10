import React, { useState } from "react";
import { Stage, Layer, Rect, Circle } from "react-konva";

// 바퀴 위치 타입 정의
interface WheelPosition {
  x: number;
  y: number;
}

// 바퀴 상태 타입 정의
interface WheelsState {
  frontLeft: WheelPosition;
  frontRight: WheelPosition;
  rearLeft: WheelPosition;
  rearRight: WheelPosition;
}

const CarWithMovableWheels: React.FC = () => {
  // 초기 바퀴 위치
  const initialWheels: WheelsState = {
    frontLeft: { x: 50, y: 100 },
    frontRight: { x: 150, y: 100 },
    rearLeft: { x: 50, y: 150 },
    rearRight: { x: 150, y: 150 },
  };

  // 상태 관리
  const [selectedWheel, setSelectedWheel] = useState<keyof WheelsState | null>(
    null
  );
  const [wheels, setWheels] = useState<WheelsState>(initialWheels);
  const [xInput, setXInput] = useState<string>("");
  const [yInput, setYInput] = useState<string>("");

  // 바퀴 선택 핸들러
  const handleWheelSelect = (wheelName: keyof WheelsState) => {
    setSelectedWheel(wheelName);
    setXInput(wheels[wheelName].x.toString());
    setYInput(wheels[wheelName].y.toString());
  };

  // 위치 업데이트 핸들러
  const updateWheelPosition = () => {
    if (selectedWheel && xInput !== "" && yInput !== "") {
      setWheels((prev) => ({
        ...prev,
        [selectedWheel]: {
          x: parseInt(xInput),
          y: parseInt(yInput),
        },
      }));
    }
  };

  return (
    <div style={{ display: "flex", gap: "20px" }}>
      {/* 캔버스 */}
      <Stage width={300} height={600}>
        <Layer>
          {/* 차체 */}
          <Rect
            x={30}
            y={60}
            width={200}
            height={350}
            fill="blue"
            cornerRadius={10}
          />

          {/* 바퀴들 */}
          {Object.entries(wheels).map(([wheelName, position]) => (
            <Circle
              key={wheelName}
              x={position.x}
              y={position.y}
              radius={15}
              fill={selectedWheel === wheelName ? "red" : "black"}
              onClick={() => handleWheelSelect(wheelName as keyof WheelsState)}
              stroke="yellow"
              strokeWidth={selectedWheel === wheelName ? 2 : 0}
            />
          ))}
        </Layer>
      </Stage>

      {/* 입력 컨트롤 패널 */}
      <div>
        <h3>바퀴 위치 조정</h3>
        <p>선택된 바퀴: {selectedWheel || "없음"}</p>
        <div>
          <label>
            X 좌표:
            <input
              type="number"
              value={xInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setXInput(e.target.value)
              }
              disabled={!selectedWheel}
            />
          </label>
        </div>
        <div>
          <label>
            Y 좌표:
            <input
              type="number"
              value={yInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setYInput(e.target.value)
              }
              disabled={!selectedWheel}
            />
          </label>
        </div>
        <button
          onClick={updateWheelPosition}
          disabled={!selectedWheel}
          style={{ marginTop: "10px" }}
        >
          위치 업데이트
        </button>
      </div>
    </div>
  );
};

// 앱 컴포넌트
const App: React.FC = () => {
  return (
    <div style={{ padding: "20px" }}>
      <h1>움직이는 바퀴가 있는 자동차</h1>
      <CarWithMovableWheels />
    </div>
  );
};

export default App;

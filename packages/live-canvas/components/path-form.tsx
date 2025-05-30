import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { Button, Space } from "antd";
import { PlusCircleOutlined, DeleteOutlined } from "@ant-design/icons";
import { useAtom } from "jotai";
import {
  SelectedPath,
  PathMenuAtom,
  PathListAtom,
} from "../state/path-persist";
import { v4 } from "uuid";

// 타입 정의
interface PathPoint {
  idx: string;
  x: number;
  y: number;
  angle: number;
}

// 스타일 설정 함수
function setOpacityTwice(targetEl: HTMLElement | null) {
  if (targetEl) {
    targetEl.style.background = "#000000";
  }
}

// 방향 설정 캔버스 컴포넌트
const DirectionCanvas: React.FC<{
  angle: number;
  onAngleChange: (angle: number) => void;
}> = ({ angle, onAngleChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 5;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (angle !== undefined) {
      const angleRad = (angle * Math.PI) / 180;
      const lineEndX = centerX + radius * Math.cos(angleRad);
      const lineEndY = centerY + radius * Math.sin(angleRad);
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(lineEndX, lineEndY);
      ctx.strokeStyle = "#ff4d4f";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }, [angle]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const mouseX = e.clientX - rect.left - centerX;
    const mouseY = e.clientY - rect.top - centerY;

    let angleRad = Math.atan2(mouseY, mouseX);
    let angleDeg = (angleRad * 180) / Math.PI;
    if (angleDeg < 0) angleDeg += 360;

    onAngleChange(angleDeg);
  };

  return (
    <canvas
      ref={canvasRef}
      width={60}
      height={60}
      style={{ cursor: "pointer" }}
      onClick={handleClick}
    />
  );
};

// 테이블 행 컴포넌트
const PathRow = React.memo(
  ({
    row,
    idx,
    setSelectedPathData,
    handleAngleChange,
    handleDeletePoint,
    handleAddPoint,
  }: {
    row: PathPoint;
    idx: number;
    setSelectedPathData: (data: PathPoint) => void;
    handleAngleChange: (idx: string, angle: number) => void;
    handleDeletePoint: (idx: string) => void;
    handleAddPoint: () => void;
  }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [tempAngle, setTempAngle] = useState<string | number>(row.angle ?? 0);

    // angle 변경 시 tempAngle 동기화
    useEffect(() => {
      setTempAngle(row.angle ?? 0);
    }, [row.angle]);

    // 입력 완료 시 상태 업데이트
    const commitAngleChange = useCallback(() => {
      const angle = Number.isFinite(parseFloat(String(tempAngle)))
        ? Math.floor(parseFloat(String(tempAngle))) % 360
        : 0;
      const normalizedAngle = angle >= 0 ? angle : angle + 360;
      handleAngleChange(row.idx, normalizedAngle);
    }, [tempAngle, row.idx, handleAngleChange]);

    return (
      <tr
        key={row.idx}
        id={`tb_${row.idx}`}
        onClick={() => setSelectedPathData(row)}
      >
        <td>{idx + 1}</td>
        <td>{row.x ?? "N/A"}</td>
        <td>{row.y ?? "N/A"}</td>
        <td>
          <label htmlFor={`angle-input-${row.idx}`} style={{ display: "none" }}>
            Angle for point {idx + 1}
          </label>
          <input
            ref={inputRef}
            type="number"
            id={`angle-input-${row.idx}`}
            name={`angle-${row.idx}`}
            value={tempAngle}
            onChange={(e) => {
              setTempAngle(e.target.value); // 임시 상태 업데이트
            }}
            onBlur={commitAngleChange} // 포커스 아웃 시 상태 커밋
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitAngleChange(); // Enter 키로 상태 커밋
                inputRef.current?.focus(); // 포커스 유지
              }
            }}
            style={{ width: "60px", color: "#000" }}
          />
          °
        </td>
        <td>
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            style={{ color: "#ff4d4f" }}
            onClick={(e) => {
              e.stopPropagation();
              handleDeletePoint(row.idx);
            }}
          />
          <Button
            type="text"
            icon={<PlusCircleOutlined />}
            style={{ color: "#ff4d4f" }}
            onClick={(e) => {
              e.stopPropagation();
              handleAddPoint();
            }}
          />
        </td>
      </tr>
    );
  },
  (prevProps, nextProps) => {
    // prop 비교로 리렌더링 최소화
    return (
      prevProps.row.idx === nextProps.row.idx &&
      prevProps.row.x === nextProps.row.x &&
      prevProps.row.y === nextProps.row.y &&
      prevProps.row.angle === nextProps.row.angle &&
      prevProps.idx === nextProps.idx &&
      prevProps.setSelectedPathData === nextProps.setSelectedPathData &&
      prevProps.handleAngleChange === nextProps.handleAngleChange &&
      prevProps.handleDeletePoint === nextProps.handleDeletePoint &&
      prevProps.handleAddPoint === nextProps.handleAddPoint
    );
  }
);

const PathForm = () => {
  const [selectedPathData, setSelectedPathData] = useAtom(SelectedPath);
  const [pathMenuData, setPathMenuData] = useAtom(PathMenuAtom);
  const [pathListData, setPathListData] = useAtom(PathListAtom);
  const pointListRef = useRef<HTMLDivElement>(null);

  // 핸들러 메모이제이션
  const handleAddPoint = useCallback(() => {
    const newPoint: PathPoint = {
      idx: v4(),
      x: 0,
      y: 0,
      angle: 0,
    };
    setPathListData((prev) => [...prev, newPoint]);
    setSelectedPathData(newPoint);
  }, [setPathListData, setSelectedPathData]);

  const handleDeletePoint = useCallback(
    (idx: string) => {
      const updatedList = pathListData.filter((point) => point.idx !== idx);
      setPathListData(updatedList);
      if (selectedPathData?.idx === idx) {
        setSelectedPathData(null);
      }
    },
    [pathListData, selectedPathData, setPathListData, setSelectedPathData]
  );

  const handleAngleChange = useCallback(
    (idx: string, angle: number) => {
      const updatedList = pathListData.map((point) =>
        point.idx === idx ? { ...point, angle } : point
      );
      setPathListData(updatedList);
      if (selectedPathData?.idx === idx) {
        setSelectedPathData({ ...selectedPathData, angle });
      }
    },
    [pathListData, selectedPathData, setPathListData, setSelectedPathData]
  );

  // pathListData 메모이제이션
  const memoizedPathListData = useMemo(() => pathListData, [pathListData]);

  useEffect(() => {
    console.log("PathListData updated:", memoizedPathListData);
    memoizedPathListData.forEach((point, index) => {
      if (
        point.x === undefined ||
        point.y === undefined ||
        point.angle === undefined
      ) {
        console.warn(`Invalid point at index ${index}:`, point);
      }
    });
    console.log("ddf");
  }, [memoizedPathListData]);

  useEffect(() => {
    if (pointListRef.current && selectedPathData?.idx) {
      const targetRow = pointListRef.current.querySelector(
        `#tb_${selectedPathData.idx}`
      );
      if (targetRow) {
        targetRow.scrollIntoView({ behavior: "smooth", block: "start" });
        pointListRef.current.querySelectorAll("tr").forEach((tr) => {
          tr.style.background = "";
        });
        setOpacityTwice(targetRow as HTMLElement);
      }
    }
  }, [selectedPathData]);

  return (
    <>
      <div
        style={{
          display:
            !selectedPathData && pathListData.length === 0 ? "none" : "block",
          zIndex: "9999",
          position: "fixed",
          top: "100px",
          right: "20px",
          maxWidth: "500px",
          margin: "0 auto",
          padding: "0px 14px 14px 14px",
          background: "rgba(255, 255, 255, 0.434)",
        }}
      >
        <h3 style={{ color: "#ffffff" }}>Path information</h3>
        <div style={{ height: "100px" }}>
          {selectedPathData && (
            <>
              <h5 style={{ color: "#ffffff" }}>Detail</h5>
              <table className="glass-table scale-in-center">
                <thead>
                  <tr>
                    <td>{selectedPathData.idx}</td>
                    <td>{selectedPathData.x ?? "N/A"}</td>
                    <td>{selectedPathData.y ?? "N/A"}</td>
                    <td>{selectedPathData.angle ?? "N/A"}°</td>
                  </tr>
                  <tr>
                    <td></td>
                    <td>key</td>
                    <td>val</td>
                    <td></td>
                  </tr>
                </thead>
              </table>
              <div style={{ marginTop: "10px", textAlign: "center" }}>
                <DirectionCanvas
                  angle={selectedPathData.angle ?? 0}
                  onAngleChange={(angle) =>
                    handleAngleChange(selectedPathData.idx, angle)
                  }
                />
              </div>
            </>
          )}
        </div>
        {memoizedPathListData && (
          <>
            <div
              style={{
                overflow: "scroll",
                height: "500px",
              }}
              ref={pointListRef}
            >
              <table className="glass-table scale-in-center">
                <thead>
                  <tr>
                    <th>no</th>
                    <th>x</th>
                    <th>y</th>
                    <th>angle</th>
                    <th>action</th>
                  </tr>
                </thead>
                <tbody>
                  {memoizedPathListData.length > 0 &&
                    memoizedPathListData.map((row, idx) => (
                      <PathRow
                        key={row.idx}
                        row={row}
                        idx={idx}
                        setSelectedPathData={setSelectedPathData}
                        handleAngleChange={handleAngleChange}
                        handleDeletePoint={handleDeletePoint}
                        handleAddPoint={handleAddPoint}
                      />
                    ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default PathForm;

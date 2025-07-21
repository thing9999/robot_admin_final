// chart.tsx
import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import "./chart.css";
import { extractTime, timeStamp } from "../../utils/common";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  LeftSquareOutlined,
  RightSquareOutlined,
  CaretRightOutlined,
  CaretLeftOutlined,
  DoubleRightOutlined,
  DoubleLeftOutlined,
} from "@ant-design/icons";

interface ChartProps {
  chartData: any;
  selectedLog: any;
  onSelectSno: (sno: string) => void; // 콜백 함수 추가
}

const Chart = ({ chartData, selectedLog, onSelectSno }: ChartProps) => {
  const [chartDataList, setChartDataList] = useState(chartData);
  const [data, setData] = useState([]);
  const [startIndex, setStartIndex] = useState(0);
  const [hoveredSide, setHoveredSide] = useState<{
    [key: number]: { left: boolean; right: boolean };
  }>({});
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [lastMoveTime, setLastMoveTime] = useState(0);

  const xAxisCount = 50;
  const scrollStep = 25;
  const chartWidth = 1140;
  const chartMargin = { top: 4, right: 10, left: 0, bottom: 0 };
  const legendWidth = 150; // 레전드의 예상 너비 (필요에 따라 조정)
  const xAxisProps = {
    dataKey: "time",
    interval: 5,
    domain: [0, 3],
  };
  const moveDelay = 100;

  useEffect(() => {
    setChartDataList(chartData);
    setStartIndex(0);
  }, [chartData]);

  useEffect(() => {
    setFilteredData();
  }, [chartDataList, startIndex]);

  useEffect(() => {
    if (selectedLog && selectedLog.includes("b +")) {
      setFilteredData(selectedLog);
    }
  }, [selectedLog]);

  const setFilteredData = (selectedLog?: string) => {
    let slicedData = [];

    if (selectedLog) {
      const sno = timeStamp(selectedLog);
      const logIndex = chartDataList.findIndex((item: any) => item.sno === sno);

      if (logIndex !== -1) {
        const newStartIndex = Math.max(0, logIndex - 24);
        slicedData = chartDataList.slice(
          newStartIndex,
          newStartIndex + xAxisCount
        );
        setStartIndex(newStartIndex);
      } else {
        console.warn(`시간 ${sno}에 해당하는 데이터를 찾을 수 없습니다.`);
        slicedData = chartDataList.slice(startIndex, startIndex + xAxisCount);
      }
    } else {
      slicedData = chartDataList.slice(startIndex, startIndex + xAxisCount);
    }

    setData(slicedData);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStartX(e.clientX);
      setLastMoveTime(0);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || e.buttons !== 1) return;

    const currentTime = Date.now();
    if (currentTime - lastMoveTime < moveDelay) return;

    const deltaX = dragStartX - e.clientX;
    let indexChange = 0;

    if (deltaX > 0) {
      indexChange = scrollStep;
    } else if (deltaX < 0) {
      indexChange = -scrollStep;
    }

    const newStartIndex = Math.max(
      0,
      Math.min(chartDataList.length - xAxisCount, startIndex + indexChange)
    );

    setStartIndex(newStartIndex);
    setDragStartX(e.clientX);
    setLastMoveTime(currentTime);
  };

  const handleMouseUp = () => {
    setIsDragging(false);

    const middleIndex = Math.floor(data.length / 2);
    const middleData: any = data[middleIndex];
    if (middleData && middleData.sno) {
      onSelectSno(middleData.sno);
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      window.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);

  const handleMouseEnter = (
    chartIndex: number,
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const chartWidth = rect.width;
    const isLeftSide = mouseX < chartWidth * 0.2;
    const isRightSide = mouseX > chartWidth * 0.8;

    setHoveredSide((prev) => ({
      ...prev,
      [chartIndex]: {
        left: isLeftSide,
        right: isRightSide,
      },
    }));
  };

  const handleMouseMoveChart = (
    chartIndex: number,
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const chartWidth = rect.width;
    const isLeftSide = mouseX < chartWidth * 0.2;
    const isRightSide = mouseX > chartWidth * 0.8;

    setHoveredSide((prev) => ({
      ...prev,
      [chartIndex]: {
        left: isLeftSide,
        right: isRightSide,
      },
    }));
  };

  const handleMouseLeave = (chartIndex: number) => {
    setHoveredSide((prev) => ({
      ...prev,
      [chartIndex]: { left: false, right: false },
    }));
  };

  const handleLeftClick = () => {
    const newStartIndex = Math.max(0, startIndex - scrollStep);
    setStartIndex(newStartIndex);
  };

  const handleRightClick = () => {
    const newStartIndex = Math.min(
      chartDataList.length - xAxisCount,
      startIndex + scrollStep
    );
    setStartIndex(newStartIndex);
  };

  const charts = [
    {
      lines: [
        { dataKey: "vel_0", stroke: "#000000", name: "LeftNav_Target_Vel" },
        { dataKey: "vel_1", stroke: "#C94129", name: "LeftMCU_Target_Vel" },
        { dataKey: "vel_2", stroke: "#51A7F9", name: "LeftMCU_Feedback_Vel" },
      ],
    },
    {
      lines: [
        { dataKey: "vel_4", stroke: "#000000", name: "RightNav_Target_Vel" },
        { dataKey: "vel_5", stroke: "#C94129", name: "RightMCU_Target_Vel" },
        { dataKey: "vel_6", stroke: "#51A7F9", name: "RightMCU_Feedback_Vel" },
      ],
    },
    {
      lines: [
        {
          dataKey: "vel_2",
          stroke: "#0C64C3",
          name: "LeftCurrent",
          type: "step",
        },
      ],
    },
    {
      lines: [
        { dataKey: "vel_7", stroke: "#C3971D", name: "Angle" },
        { dataKey: "vel_9", stroke: "#DE6A19", name: "BoashAngle" },
      ],
    },
    {
      lines: [{ dataKey: "vel_8", stroke: "#763E9B", name: "BatterymA" }],
    },
  ];

  return (
    <div className="chart-container">
      {charts.map((chart, index) => (
        <div
          className="chart-section"
          key={index}
          style={{
            position: "relative",
            cursor: isDragging ? "grabbing" : "grab",
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={(e) => {
            handleMouseMove(e);
            handleMouseMoveChart(index, e);
          }}
          onMouseUp={handleMouseUp}
          onMouseEnter={(e) => handleMouseEnter(index, e)}
          onMouseLeave={() => handleMouseLeave(index)}
        >
          <LineChart
            key={`chart-${startIndex}`}
            width={chartWidth}
            height={114}
            data={data}
            margin={chartMargin}
          >
            <defs>
              <clipPath id={`clip-${index}`}>
                <rect x="0" y="0" width={chartWidth} height="114" />
              </clipPath>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              {...xAxisProps}
              tickFormatter={index === charts.length - 1 ? undefined : () => ""}
              dataKey="time"
            />
            <YAxis />
            <Tooltip />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              wrapperStyle={{ paddingLeft: 36, paddingRight: 0 }}
            />
            {chart.lines.map((line: any) => (
              <Line
                key={line.dataKey}
                type={line.type || "linear"}
                dataKey={line.dataKey}
                stroke={line.stroke}
                name={line.name}
                strokeWidth={3}
                dot={false}
                isAnimationActive={false}
                animationDuration={300}
                animationEasing="linear"
                clipPath={`url(#clip-${index})`}
                className="animated-line"
              />
            ))}
          </LineChart>
          {hoveredSide[index]?.left && (
            <div
              className="chart-icon chart-icon-left"
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
                zIndex: 10,
              }}
              onClick={handleLeftClick}
            >
              <CaretLeftOutlined
                style={{ fontSize: "20px", color: "#607D8B" }}
              />
            </div>
          )}
          {hoveredSide[index]?.right && (
            <div
              className="chart-icon chart-icon-right"
              style={{
                position: "absolute",
                left: chartWidth - legendWidth - chartMargin.right - 40, // 레전드 너비와 여백을 고려
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
                zIndex: 10,
              }}
              onClick={handleRightClick}
            >
              <CaretRightOutlined
                style={{ fontSize: "20px", color: "#607D8B" }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Chart;

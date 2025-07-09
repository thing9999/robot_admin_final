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
}

const Chart = ({ chartData, selectedLog }: ChartProps) => {
  const [chartDataList, setChartDataList] = useState(chartData);
  const [data, setData] = useState([]);
  const [startIndex, setStartIndex] = useState(0); // 시작 인덱스 상태 추가
  const [hoveredSide, setHoveredSide] = useState<{
    [key: number]: "left" | "right" | null;
  }>({});

  const xAxisCount = 50;
  const chartWidth = 1140;
  const chartMargin = { top: 4, right: 10, left: 0, bottom: 0 };
  const xAxisProps = {
    dataKey: "time",
    interval: 5, // 5초마다 x 축 출력
    domain: [0, 3],
  };

  // chartData prop이 변경될 때 chartDataList 갱신
  useEffect(() => {
    setChartDataList(chartData);
    setStartIndex(0); // 데이터 변경 시 시작 인덱스 초기화
  }, [chartData]);

  // chartDataList 또는 startIndex 변경 시 데이터 갱신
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
        slicedData = chartDataList.slice(logIndex, logIndex + xAxisCount);
        setStartIndex(logIndex); // 선택된 로그로 시작 인덱스 설정
      } else {
        console.warn(`시간 ${sno}에 해당하는 데이터를 찾을 수 없습니다.`);
        slicedData = chartDataList.slice(startIndex, startIndex + xAxisCount);
      }
    } else {
      slicedData = chartDataList.slice(startIndex, startIndex + xAxisCount);
    }

    setData(slicedData);
  };

  // 좌측 아이콘 클릭 핸들러: 이전 xAxisCount 데이터로 이동
  const handleLeftClick = () => {
    const newStartIndex = Math.max(0, startIndex - xAxisCount); // 음수 인덱스 방지
    setStartIndex(newStartIndex);
  };

  // 우측 아이콘 클릭 핸들러: 다음 xAxisCount 데이터로 이동
  const handleRightClick = () => {
    const newStartIndex = Math.min(
      chartDataList.length - xAxisCount,
      startIndex + xAxisCount
    ); // 데이터 범위 초과 방지
    setStartIndex(newStartIndex);
  };

  // 마우스 오버 이벤트 핸들러
  const handleMouseEnter = (chartIndex: number, side: "left" | "right") => {
    setHoveredSide((prev) => ({ ...prev, [chartIndex]: side }));
  };

  const handleMouseLeave = (chartIndex: number) => {
    setHoveredSide((prev) => ({ ...prev, [chartIndex]: null }));
  };

  const charts = [
    // ... 기존 차트 설정 유지 ...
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
          style={{ position: "relative" }}
          onMouseEnter={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const side = mouseX < rect.width / 2 ? "left" : "right";
            handleMouseEnter(index, side);
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const halfWidth = rect.width / 2;
            if (Math.abs(mouseX - halfWidth) < 50) {
              handleMouseLeave(index);
            } else {
              const side = mouseX < halfWidth ? "left" : "right";
              handleMouseEnter(index, side);
            }
          }}
          onMouseLeave={() => handleMouseLeave(index)}
        >
          <LineChart
            key={`chart-${startIndex}`} // 데이터 변경 시 차트 재렌더링을 위해 key 추가
            width={chartWidth}
            height={114}
            data={data}
            margin={chartMargin}
          >
            {/* 그래프 영역을 제한하는 clipPath 정의 */}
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
                animationDuration={300} // 더 짧은 지속 시간으로 부드럽게
                animationEasing="linear" // 선형 이징으로 자연스러운 전환
                clipPath={`url(#clip-${index})`} // clipPath 적용
                className="animated-line" // CSS로 애니메이션 제어
              />
            ))}
          </LineChart>
          {hoveredSide[index] === "left" && (
            <div
              className="chart-icon chart-icon-left"
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
              }}
              onClick={handleLeftClick} // 클릭 이벤트 추가
            >
              <CaretLeftOutlined
                style={{ fontSize: "20px", color: "#607D8B" }}
              />
            </div>
          )}
          {hoveredSide[index] === "right" && (
            <div
              className="chart-icon chart-icon-right"
              style={{
                position: "absolute",
                left: chartWidth - chartMargin.right - 190,
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
              }}
              onClick={handleRightClick} // 클릭 이벤트 추가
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

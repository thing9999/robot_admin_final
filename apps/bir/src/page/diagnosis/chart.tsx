import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import "./chart.css";
import { extractTime, timeStamp } from "../../utils/common";

interface ChartProps {
  chartData: any;
  selectedLog: any;
}

const Chart = ({ chartData, selectedLog }: ChartProps) => {
  const [chartDataList, setChartDataList] = useState(chartData);
  const [data, setData] = useState([]);

  // 모든 차트에 공통적으로 적용할 설정
  const xAxisCount = 20;
  const chartWidth = 1000;
  const chartMargin = { top: 4, right: 0, left: 0, bottom: 0 };
  const xAxisProps = {
    dataKey: "time",
    // tickCount: 8, // 눈금 개수를 동일하게 설정 (0~7까지 8개)
    interval: 0, // 모든 데이터 포인트에 눈금 표시(0)
    domain: [0, 3], // X축 범위를 명시적으로 설정
  };

  // chartData prop이 변경될 때 chartDataList를 갱신
  useEffect(() => {
    setChartDataList(chartData);
  }, [chartData]);

  // chartDataList 변경 감지
  useEffect(() => {
    // console.log("chartDataList 변경되었습니다:");
    // console.log("chartDataList ::::::::::::::::: ", chartDataList);
    setFilteredData();
  }, [chartDataList]);

  useEffect(() => {
    // if (selectedLog && selectedLog.includes("b +8 +1 +8 +8 ")) {
    if (
      selectedLog &&
      (selectedLog.includes("b +1 +0 +1 +1 ") ||
        selectedLog.includes("b +8 +1 +8 +8 "))
    ) {
      //   console.log("selectedLog ::::: ", selectedLog);
      //   console.log("selectedLog ::::::::::: ", extractTime(selectedLog));
      setFilteredData(selectedLog);
    }
  }, [selectedLog]);

  const setFilteredData = (selectedLog?: string) => {
    let slicedData = chartDataList.slice(0, xAxisCount - 1);

    if (selectedLog) {
      //   const selectedTime = extractTime(selectedLog); // selectedLog에서 시간 파싱
      const sno = timeStamp(selectedLog);
      const startIndex = chartDataList.findIndex(
        (item: any) => item.sno === sno
      );

      if (startIndex !== -1) {
        // 찾은 인덱스부터 xAxisCount - 1까지 슬라이스
        slicedData = chartDataList.slice(
          startIndex,
          startIndex + (xAxisCount - 1)
        );
      } else {
        console.warn(`시간 ${sno}에 해당하는 데이터를 찾을 수 없습니다.`);
      }
    }

    // console.log("slicedData ::::::::::::::::: ", slicedData);

    setData(slicedData);
  };

  return (
    <div className="chart-container">
      {/* 첫 번째 트랙 */}
      {/* LeftNav_Target_Vel(vel_0), LeftMCU_Target_Vel(vel_1), LeftMCU_Feedback_Vel(vel_2) */}
      <div className="chart-section">
        <LineChart
          width={chartWidth}
          height={114}
          data={data}
          margin={chartMargin}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis {...xAxisProps} tickFormatter={() => ""} />
          {/* <XAxis tickFormatter={() => ""} /> */}
          <YAxis
          // label={{ value: "속도 (mm/s)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ paddingLeft: 10 }}
          />
          <Line
            type="linear"
            dataKey="vel_0"
            stroke="#000000"
            name="LeftNav_Target_Vel"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          <Line
            type="linear"
            dataKey="vel_1"
            stroke="#C94129"
            name="LeftMCU_Target_Vel"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          <Line
            type="linear"
            dataKey="vel_2"
            stroke="#51A7F9"
            name="LeftMCU_Feedback_Vel"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          {/* <ReferenceLine stroke="red" strokeDasharray="3 3" /> */}
        </LineChart>
      </div>
      {/* 두 번째 트랙 */}
      {/* RightNav_Target_Vel(vel_4), RightMCU_Target_Vel(vel_5), RightMCU_Feedback_Vel(vel_6) */}
      <div className="chart-section">
        <LineChart
          width={chartWidth}
          height={114}
          data={data}
          margin={chartMargin}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis {...xAxisProps} tickFormatter={() => ""} />
          {/* <XAxis tickFormatter={() => ""} /> */}
          <YAxis
          // label={{ value: "속도 (mm/s)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ paddingLeft: 10 }}
          />
          <Line
            type="linear"
            dataKey="vel_4"
            stroke="#000000"
            name="RightNav_Target_Vel"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          <Line
            type="linear"
            dataKey="vel_5"
            stroke="#C94129"
            name="RightMCU_Target_Vel"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          <Line
            type="linear"
            dataKey="vel_6"
            stroke="#51A7F9"
            name="RightMCU_Feedback_Vel"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          {/* <ReferenceLine stroke="red" strokeDasharray="3 3" /> */}
        </LineChart>
      </div>
      {/* 세 번째 트랙 */}
      {/* LeftCurrent(vel_3), RightCurrent(vel_3) */}
      <div className="chart-section">
        <LineChart
          width={chartWidth}
          height={114}
          data={data}
          margin={chartMargin}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis {...xAxisProps} tickFormatter={() => ""} />
          {/* <XAxis tickFormatter={() => ""} /> */}
          <YAxis
          // label={{ value: "속도 (mm/s)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ paddingLeft: 10 }}
          />
          <Line
            type="step" // 'basis' | 'basisClosed' | 'basisOpen' | 'bumpX' | 'bumpY' | 'bump' | 'linear' | 'linearClosed' | 'natural' | 'monotoneX' | 'monotoneY' | 'monotone' | 'step' | 'stepBefore' | 'stepAfter' | Function
            dataKey="vel_2"
            stroke="#0C64C3"
            name="LeftCurrent"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          {/* <ReferenceLine stroke="red" strokeDasharray="3 3" /> */}
        </LineChart>
      </div>
      {/* 네 번째 트랙 */}
      {/* Angle(vel_7), BoashAngle(vel_9) */}
      <div className="chart-section">
        <LineChart
          width={chartWidth}
          height={114}
          data={data}
          margin={chartMargin}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis {...xAxisProps} tickFormatter={() => ""} />
          {/* <XAxis tickFormatter={() => ""} /> */}
          <YAxis
          // label={{ value: "속도 (mm/s)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ paddingLeft: 10 }}
          />
          <Line
            type="linear"
            dataKey="vel_7"
            stroke="#C3971D"
            name="Angle"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          <Line
            type="linear"
            dataKey="vel_9"
            stroke="#DE6A19"
            name="BoashAngle"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          {/* <ReferenceLine stroke="red" strokeDasharray="3 3" /> */}
        </LineChart>
      </div>
      {/* BatterymA(vel_8) */}
      <div className="chart-section">
        <LineChart
          width={chartWidth}
          height={114}
          data={data}
          margin={chartMargin}
        >
          <CartesianGrid strokeDasharray="3 3" />
          {/* <XAxis {...xAxisProps} tickFormatter={() => ""} /> */}
          <XAxis {...xAxisProps} dataKey="time" />
          <YAxis
          // label={{ value: "속도 (mm/s)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ paddingLeft: 10 }}
          />
          <Line
            type="linear"
            dataKey="vel_8"
            stroke="#763E9B"
            name="BatterymA"
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
            animationDuration={0}
          />
          {/* <ReferenceLine stroke="red" strokeDasharray="3 3" /> */}
        </LineChart>
      </div>
    </div>
  );
};

export default Chart;

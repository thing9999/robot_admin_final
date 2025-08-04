import React, { useState, useEffect, useRef } from "react";
import { Space, List, Spin, Button, Input, Checkbox, Flex, Tag } from "antd";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  MdKeyboardDoubleArrowRight,
  MdKeyboardDoubleArrowLeft,
} from "react-icons/md";
import { readFile } from "../../api/api";
import { extractTime, timeStamp } from "../../utils/common";
import "./chart.css";
import { FilterOutlined, DeleteOutlined } from "@ant-design/icons";

interface MicomProps {
  micomFilePath: string;
}

const listStyle: React.CSSProperties = {
  borderBottom: "none",
  fontSize: "12px",
  padding: "2px 0px",
  backgroundColor: "transparent",
  color: "#000",
  transition: "all 0.3s",
  cursor: "pointer",
  width: "100%",
};

// FilterItem 컴포넌트 정의
interface FilterItemProps {
  onCheckChange?: (checked: boolean) => void;
  onDeleteClick?: () => void;
  inputValue?: string;
  onInputChange?: (value: string) => void;
  checked?: boolean;
}

const FilterItem: React.FC<FilterItemProps> = ({
  onCheckChange,
  onDeleteClick,
  inputValue,
  onInputChange,
  checked = false,
}) => {
  return (
    <div style={{ display: "flex", alignItems: "center", width: "250px" }}>
      <Checkbox
        checked={checked}
        onChange={(e) => onCheckChange?.(e.target.checked)}
      />
      &nbsp;
      <Input
        style={{ width: "200px" }}
        value={inputValue}
        onChange={(e) => onInputChange?.(e.target.value)}
      />
      <DeleteOutlined
        style={{
          color: "red",
          paddingLeft: "3px",
          paddingRight: "10px",
          cursor: "pointer",
        }}
        onClick={onDeleteClick}
      />
    </div>
  );
};

export default function Micom({ micomFilePath }: MicomProps) {
  const [listData, setListData] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [filteredListData, setFilteredListData] = useState<any[]>([]);
  const scrollableDivRef = useRef<HTMLDivElement>(null);
  const listItemRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [showFilterPage, setShowFilterPage] = useState(false);

  // Chart 관련 상태
  const [chartDataList, setChartDataList] = useState(filteredListData);
  const [data, setData] = useState([]);
  const [startIndex, setStartIndex] = useState(0);
  const [hoveredSide, setHoveredSide] = useState<{
    left: boolean;
    right: boolean;
  }>({ left: false, right: false });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [lastMoveTime, setLastMoveTime] = useState(0);

  // 필터 항목 상태 관리
  const [filterItems, setFilterItems] = useState([
    { id: 1, checked: false, value: "" },
    { id: 2, checked: false, value: "" },
    { id: 3, checked: false, value: "" },
    { id: 4, checked: false, value: "" },
    { id: 5, checked: false, value: "" },
    { id: 6, checked: false, value: "" },
    { id: 7, checked: false, value: "" },
    { id: 8, checked: false, value: "" },
    { id: 9, checked: false, value: "" },
    { id: 10, checked: false, value: "" },
    { id: 11, checked: false, value: "" },
    { id: 12, checked: false, value: "" },
  ]);

  const xAxisCount = 50;
  const scrollStep = 25;
  const chartWidth = 1140;
  const chartMargin = { top: 4, right: 10, left: 0, bottom: 0 };
  const legendWidth = 150;
  const xAxisProps = {
    dataKey: "time",
    interval: 5,
    domain: [0, 3],
  };
  const moveDelay = 100;

  const readFileLn = async () => {
    try {
      setLoading(true);
      const response = await readFile(micomFilePath);
      setListData(response.fileList);
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRowClick = (item: string) => {
    setSelectedItem(item);
  };

  const handleChartSelect = (sno: string) => {
    const item = listData.find((data) => timeStamp(data) === sno);
    if (item) {
      setSelectedItem(item);
      const itemRef = listItemRefs.current[sno];
      if (itemRef && scrollableDivRef.current) {
        const itemTop = itemRef.offsetTop;
        scrollableDivRef.current.scrollTo({
          top: itemTop - scrollableDivRef.current.offsetHeight / 2,
          behavior: "smooth",
        });
      }
    }
  };

  const filterLogData = (data: string[]) => {
    const filtered = data
      .filter((item) => item.includes("b +"))
      .map((item) => {
        const time = extractTime(item);
        const sno = timeStamp(item);
        const dataStartIndex: number = item.indexOf("b +") + "b +".length;
        const velData = item.slice(dataStartIndex).trim().split(" ").slice(6);
        const velObject: { [key: string]: number } = {};
        velData.forEach((value, index) => {
          velObject[`vel_${index}`] = parseInt(value.replace(/^\+/, ""), 10);
        });
        return { time, sno, ...velObject };
      });
    setFilteredListData(filtered);
    setChartDataList(filtered);
  };

  const handleFilterButtonClick = () => {
    setShowFilterPage(true);
  };

  const handleCloseButtonClick = () => {
    setShowFilterPage(false);
  };

  // 필터 항목 핸들러
  const handleCheckChange = (id: number, checked: boolean) => {
    setFilterItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked } : item))
    );
  };

  const handleInputChange = (id: number, value: string) => {
    setFilterItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, value } : item))
    );
  };

  const handleDeleteClick = (id: number) => {
    setFilterItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectAll = () => {
    setFilterItems((prev) => prev.map((item) => ({ ...item, checked: true })));
  };

  const handleDeselectAll = () => {
    setFilterItems((prev) => prev.map((item) => ({ ...item, checked: false })));
  };

  const handleReset = () => {
    setFilterItems([
      { id: 1, checked: false, value: "" },
      { id: 2, checked: false, value: "" },
      { id: 3, checked: false, value: "" },
      { id: 4, checked: false, value: "" },
    ]);
  };

  const handleSaveState = () => {
    console.log("Filter state saved:", filterItems);
  };

  const handleSearch = () => {
    console.log("Search with filters:", filterItems);
    setShowFilterPage(false);
  };

  useEffect(() => {
    if (micomFilePath) {
      readFileLn();
    }
  }, [micomFilePath]);

  useEffect(() => {
    if (listData.length > 0) {
      filterLogData(listData);
      if (scrollableDivRef.current) {
        scrollableDivRef.current.scrollTop = 0;
      }
    }
  }, [listData]);

  useEffect(() => {
    setChartDataList(filteredListData);
    setStartIndex(0);
  }, [filteredListData]);

  useEffect(() => {
    setFilteredData();
  }, [chartDataList, startIndex]);

  useEffect(() => {
    if (selectedItem && selectedItem.includes("b +")) {
      setFilteredData(selectedItem);
    }
  }, [selectedItem]);

  useEffect(() => {
    if (!showFilterPage && selectedItem && scrollableDivRef.current) {
      const sno = timeStamp(selectedItem);
      const itemRef = listItemRefs.current[sno];
      if (itemRef) {
        const itemTop = itemRef.offsetTop;
        scrollableDivRef.current.scrollTo({
          top: itemTop - scrollableDivRef.current.offsetHeight / 2,
          behavior: "smooth",
        });
      }
    }
  }, [showFilterPage, selectedItem]);

  const setFilteredData = (selectedLog?: string) => {
    let slicedData: any = [];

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
      handleChartSelect(middleData.sno);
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

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const chartWidth = rect.width;
    const isLeftSide = mouseX < chartWidth * 0.2;
    const isRightSide = mouseX > chartWidth * 0.8;

    setHoveredSide({
      left: isLeftSide,
      right: isRightSide,
    });
  };

  const handleMouseMoveChart = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const chartWidth = rect.width;
    const isLeftSide = mouseX < chartWidth * 0.2;
    const isRightSide = mouseX > chartWidth * 0.8;

    setHoveredSide({
      left: isLeftSide,
      right: isRightSide,
    });
  };

  const handleMouseLeave = () => {
    setHoveredSide({ left: false, right: false });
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
    <>
      {!showFilterPage && (
        <div style={{ width: "100%", padding: "0 8px" }}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <Space direction="horizontal">
              <div
                id="scrollableDiv"
                ref={scrollableDivRef}
                style={{
                  height: "172px",
                  width: "874px",
                  overflow: "auto",
                  padding: "2px 8px",
                  marginLeft: "58px",
                  border: "1px solid #000000",
                  position: "relative",
                  boxSizing: "border-box",
                }}
              >
                {loading && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      zIndex: 10,
                    }}
                  >
                    <Spin />
                  </div>
                )}
                <List
                  style={{
                    backgroundColor: "transparent",
                  }}
                  dataSource={listData}
                  renderItem={(item) => {
                    const sno = timeStamp(item);
                    return (
                      <List.Item
                        ref={(el) => (listItemRefs.current[sno] = el)}
                        style={{
                          ...listStyle,
                          backgroundColor:
                            selectedItem === item ? "#1890ff" : "transparent",
                          color: selectedItem === item ? "#fff" : "#000",
                        }}
                        onClick={() => handleRowClick(item)}
                      >
                        {item}
                      </List.Item>
                    );
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  paddingLeft: "20px",
                }}
              >
                <Button
                  style={{ width: "120px", height: "80px" }}
                  onClick={handleFilterButtonClick}
                >
                  FILTERS
                </Button>
              </div>
            </Space>
            <Space style={{ width: "100%" }}>
              {filteredListData.length > 0 && (
                <div
                  className="chart-container"
                  style={{ position: "relative" }}
                  onMouseEnter={handleMouseEnter}
                  onMouseUp={handleMouseUp}
                  onMouseMove={handleMouseMoveChart}
                  onMouseLeave={handleMouseLeave}
                >
                  {charts.map((chart, index) => (
                    <div
                      className="chart-section"
                      key={index}
                      style={{
                        position: "relative",
                        cursor: isDragging ? "grabbing" : "grab",
                      }}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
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
                          tickFormatter={
                            index === charts.length - 1 ? undefined : () => ""
                          }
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
                    </div>
                  ))}
                  {hoveredSide.left && (
                    <div
                      className="chart-icon chart-icon-left"
                      style={{
                        position: "absolute",
                        left: 4,
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        zIndex: 10,
                      }}
                      onClick={handleLeftClick}
                    >
                      <MdKeyboardDoubleArrowLeft
                        style={{ fontSize: "35px", color: "#607D8B" }}
                      />
                    </div>
                  )}
                  {hoveredSide.right && (
                    <div
                      className="chart-icon chart-icon-right"
                      style={{
                        position: "absolute",
                        left: chartWidth - legendWidth - chartMargin.right - 50,
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        zIndex: 10,
                      }}
                      onClick={handleRightClick}
                    >
                      <MdKeyboardDoubleArrowRight
                        style={{ fontSize: "35px", color: "#607D8B" }}
                      />
                    </div>
                  )}
                </div>
              )}
            </Space>
          </Space>
        </div>
      )}
      {showFilterPage && (
        <div
          style={{ width: "1100px", padding: "10px", border: "solid 1px #CCC" }}
        >
          <Space
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ paddingLeft: "10px", fontWeight: "bold" }}>
              <FilterOutlined /> FILTERS
            </div>
            <div>
              <Button onClick={handleCloseButtonClick} size="small">
                닫기
              </Button>
            </div>
          </Space>
          <Space
            style={{
              width: "100%",
              display: "flex",
              marginTop: "20px",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                paddingLeft: "10px",
                fontWeight: "bold",
                width: "600px",
              }}
            >
              <Button
                color="cyan"
                variant="solid"
                size="small"
                onClick={handleSelectAll}
              >
                전체선택
              </Button>
              &nbsp;&nbsp;
              <Button
                color="cyan"
                variant="solid"
                size="small"
                onClick={handleDeselectAll}
              >
                전체해제
              </Button>
              &nbsp;&nbsp;
              <Button
                color="cyan"
                variant="solid"
                size="small"
                onClick={handleSaveState}
              >
                상태저장
              </Button>
              &nbsp;&nbsp;
              <Button
                color="cyan"
                variant="solid"
                size="small"
                onClick={handleReset}
              >
                초기화
              </Button>
            </div>
            <div style={{ paddingRight: "10px" }}>
              <span>필터</span> &nbsp;&nbsp;
              <Input style={{ width: "200px" }} /> &nbsp;
              <Button
                color="primary"
                variant="solid"
                style={{ width: "60px", height: "30px" }}
                onClick={handleSearch}
              >
                등록
              </Button>
            </div>
          </Space>
          <Space
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                marginTop: "10px",
                marginBottom: "18px",
                border: "solid 1px #CCC",
                width: "1060px",
                paddingTop: "16px",
                paddingBottom: "18px",
                paddingLeft: "16px",
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: "10px",
                alignItems: "center",
                justifyContent: "flex-start",
                minHeight: "60px", // 최소 높이 추가로 문구가 중앙에 위치하도록
              }}
            >
              {filterItems.length > 0 ? (
                filterItems.map((item) => (
                  <FilterItem
                    key={item.id}
                    checked={item.checked}
                    inputValue={item.value}
                    onCheckChange={(checked) =>
                      handleCheckChange(item.id, checked)
                    }
                    onInputChange={(value) => handleInputChange(item.id, value)}
                    onDeleteClick={() => handleDeleteClick(item.id)}
                  />
                ))
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "#888",
                    fontSize: "16px",
                  }}
                >
                  필터를 등록해 주세요
                </div>
              )}
            </div>
          </Space>
          <Space
            style={{
              width: "100%",
              display: "flex",
              marginTop: "10px",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                paddingLeft: "10px",
                fontWeight: "bold",
                width: "1000px",
              }}
            >
              <Flex gap="4px 0" wrap>
                <Tag bordered={true} closable>
                  emergency
                </Tag>
                <Tag bordered={true} closable>
                  dead
                </Tag>
                <Tag bordered={true} closable>
                  emergency
                </Tag>
                <Tag bordered={true} closable>
                  dead
                </Tag>
                <Tag bordered={true} closable>
                  emergency
                </Tag>
                <Tag bordered={true} closable>
                  dead
                </Tag>
                <Tag bordered={true} closable>
                  emergency
                </Tag>
                <Tag bordered={true} closable>
                  dead
                </Tag>
                <Tag bordered={true} closable>
                  emergency
                </Tag>
                <Tag bordered={true} closable>
                  dead
                </Tag>
              </Flex>
            </div>
            <div style={{ paddingRight: "10px" }}>
              <Button
                color="primary"
                variant="solid"
                style={{ width: "60px", height: "30px" }}
              >
                검색
              </Button>
            </div>
          </Space>
          <Space>
            <div
              id="scrollableDiv"
              style={{
                width: "1060px",
                height: 300,
                marginLeft: "10px",
                marginTop: "10px",
                marginBottom: "10px",
              }}
            >
              <List bordered style={{ height: 300 }} />
            </div>
          </Space>
        </div>
      )}
    </>
  );
}

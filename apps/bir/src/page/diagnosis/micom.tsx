import React, { useState, useEffect, useRef } from "react";
import {
  Space,
  List,
  Spin,
  Button,
  Input,
  Checkbox,
  Flex,
  Tag,
  message,
} from "antd";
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
      <Input
        style={{ width: "200px", marginLeft: "6px" }}
        value={inputValue}
        readOnly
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
  const [messageApi, contextHolder] = message.useMessage();
  const [listData, setListData] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [filteredListData, setFilteredListData] = useState<any[]>([]);
  const [filteredSearchData, setFilteredSearchData] = useState<string[]>([]); // 검색 결과 데이터 상태 추가
  const scrollableDivRef = useRef<HTMLDivElement>(null);
  const searchListRef = useRef<HTMLDivElement>(null);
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
  interface FilterItemType {
    id: number;
    checked: boolean;
    filter: string; // FilterItem 컴포넌트의 inputValue와 이름 일치
  }
  const [filterItems, setFilterItems] = useState<FilterItemType[]>([]);

  const [filterInput, setFilterInput] = useState(""); // Input 값을 위한 상태 추가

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
    setShowFilterPage(false); // 필터 창 닫기
    const sno = timeStamp(item);
    const itemRef = listItemRefs.current[sno];
    if (itemRef && scrollableDivRef.current) {
      const itemTop = itemRef.offsetTop;
      scrollableDivRef.current.scrollTo({
        top: itemTop - scrollableDivRef.current.offsetHeight / 2,
        behavior: "smooth",
      });
    }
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
        const velData = item.slice(dataStartIndex).trim().split(" ").slice(4);
        const velObject: { [key: string]: number } = {};
        velData.forEach((value, index) => {
          let parsedValue = parseInt(value.replace(/^\+/, ""), 10);
          if (index === 0 || index === 5) {
            // vel_04에 해당하는 인덱스
            parsedValue *= 10;
          }
          velObject[`vel_${index}`] = parsedValue;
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
    setFilterItems((prev: any) =>
      prev.map((item: any) => (item.id === id ? { ...item, checked } : item))
    );
  };

  const handleInputChange = (id: number, value: string) => {
    setFilterItems((prev: any) =>
      prev.map((item: any) => (item.id === id ? { ...item, value } : item))
    );
  };

  const handleDeleteClick = (id: number) => {
    setFilterItems((prev: any) => prev.filter((item: any) => item.id !== id));
  };

  const handleSelectAll = () => {
    setFilterItems((prev: any) =>
      prev.map((item: any) => ({ ...item, checked: true }))
    );
  };

  const handleDeselectAll = () => {
    setFilterItems((prev: any) =>
      prev.map((item: any) => ({ ...item, checked: false }))
    );
  };

  const handleReset = () => {
    try {
      const savedFilters = localStorage.getItem("filterItems");
      if (savedFilters) {
        const parsed = JSON.parse(savedFilters);
        // 데이터 형식이 올바른지 검증
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (item) =>
              typeof item.id === "number" &&
              typeof item.checked === "boolean" &&
              typeof item.filter === "string"
          )
        ) {
          setFilterItems(parsed);
          messageApi.success("저장된 필터 상태로 초기화 되었습니다");
        } else {
          throw new Error("Invalid filterItems format");
        }
      } else {
        setFilterItems([]);
        messageApi.info(
          "저장된 필터 상태가 없습니다. 빈 상태로 초기화 되었습니다"
        );
      }
      // List 초기화
      setFilteredSearchData([]);
      setSelectedItem(null);
      if (searchListRef.current) {
        searchListRef.current.scrollTop = 0;
      }
    } catch (error) {
      console.error("Error loading filter state from localStorage:", error);
      setFilterItems([]);
      messageApi.error(
        "필터 상태 초기화에 실패했습니다. 빈 상태로 초기화 되었습니다"
      );
    }
  };

  const handleSaveState = () => {
    try {
      localStorage.setItem("filterItems", JSON.stringify(filterItems));
      messageApi.success("현재 필터 상태를 저장하였습니다");
      console.log("Filter state saved:", filterItems);
    } catch (error) {
      console.error("Error saving filter state to localStorage:", error);
      messageApi.error("필터 상태 저장에 실패했습니다");
    }
  };

  // 등록 버튼 클릭 핸들러
  const handleRegist = () => {
    if (!filterInput.trim()) {
      messageApi.warning("필터값을 먼저 등록해 주세요");
      return;
    }

    setFilterItems((prev) => [
      ...prev,
      {
        id: prev.length ? prev[prev.length - 1].id + 1 : 1, // 새로운 ID 생성
        checked: false,
        filter: filterInput,
      },
    ]);
    setFilterInput(""); // Input 초기화
  };

  // Input 값 변경 핸들러
  const handleFilterInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilterInput(e.target.value);
  };

  // Tag 닫기 핸들러
  const handleTagClose = (id: number) => {
    setFilterItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: false } : item))
    );
  };

  // 검색 핸들러
  const handleSearch = () => {
    const checkedFilters = filterItems
      .filter((item) => item.checked)
      .map((item) => item.filter);

    if (checkedFilters.length === 0) {
      messageApi.warning("검색하려면 하나 이상의 필터를 선택하세요");
      setFilteredSearchData([]);
      setSelectedItem(null); // 선택 상태 초기화
      if (searchListRef.current) {
        searchListRef.current.scrollTop = 0; // 스크롤 초기화
      }
      return;
    }

    const filteredData = listData.filter((item) =>
      checkedFilters.some((filter) =>
        item.toLowerCase().includes(filter.toLowerCase())
      )
    );

    setFilteredSearchData(filteredData);
    setSelectedItem(null); // 선택 상태 초기화
    if (searchListRef.current) {
      searchListRef.current.scrollTop = 0; // 스크롤 초기화
    }

    if (filteredData.length > 0) {
      messageApi.success(`검색 완료: ${filteredData.length}개의 결과`);
    } else {
      messageApi.info("검색 결과가 없습니다");
    }
  };

  // 검색 버튼 활성화 여부를 결정하는 조건
  const isSearchDisabled = !filterItems.some((item) => item.checked);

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

  useEffect(() => {
    const savedFilters = localStorage.getItem("filterItems");
    if (savedFilters) {
      try {
        setFilterItems(JSON.parse(savedFilters));
      } catch (error) {
        console.error("Error loading filter state from localStorage:", error);
        messageApi.error("저장된 필터 상태를 불러오는데 실패했습니다");
      }
    }
  }, [messageApi]);

  const setFilteredData = (selectedLog?: string) => {
    console.log("selectedLog :::: ", selectedLog);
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
        { dataKey: "vel_2", stroke: "#000000", name: "LeftNav_Target_Vel" },
        { dataKey: "vel_3", stroke: "#C94129", name: "LeftMCU_Target_Vel" },
        { dataKey: "vel_4", stroke: "#51A7F9", name: "LeftMCU_Feedback_Vel" },
      ],
    },
    {
      lines: [
        { dataKey: "vel_6", stroke: "#000000", name: "RightNav_Target_Vel" },
        { dataKey: "vel_7", stroke: "#C94129", name: "RightMCU_Target_Vel" },
        { dataKey: "vel_8", stroke: "#51A7F9", name: "RightMCU_Feedback_Vel" },
      ],
    },
    {
      lines: [
        {
          dataKey: "vel_0",
          stroke: "#0C64C3",
          name: "LeftCurrent",
          type: "step",
        },
        {
          dataKey: "vel_5",
          stroke: "#82C040",
          name: "RightCurrent",
          type: "step",
        },
      ],
    },
    {
      lines: [
        { dataKey: "vel_9", stroke: "#C3971D", name: "Angle" },
        { dataKey: "vel_11", stroke: "#DE6A19", name: "BoashAngle" },
      ],
    },
    {
      lines: [{ dataKey: "vel_10", stroke: "#763E9B", name: "BatterymA" }],
    },
  ];

  return (
    <>
      {contextHolder}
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
                  padding: "2px 8px",
                  marginLeft: "58px",
                  border: "1px solid #000000",
                  position: "relative",
                  boxSizing: "border-box",
                  overflowY: "auto", // 스크롤바 강제 표시
                  scrollbarWidth: "thin",
                  scrollbarColor: "#888 #f1f1f1",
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
                        ref={(el: any) => (listItemRefs.current[sno] = el)}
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
              <Input
                style={{ width: "200px" }}
                value={filterInput}
                onChange={handleFilterInputChange}
              />{" "}
              <Button
                color="primary"
                variant="solid"
                style={{ width: "60px", height: "30px" }}
                onClick={handleRegist}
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
                    inputValue={item.filter}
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
                {filterItems
                  .filter((item) => item.checked)
                  .map((item) => (
                    <Tag
                      key={item.id}
                      bordered={true}
                      closable
                      onClose={() => handleTagClose(item.id)}
                    >
                      {item.filter}
                    </Tag>
                  ))}
              </Flex>
            </div>
            <div style={{ paddingRight: "10px" }}>
              <Button
                color="primary"
                variant="solid"
                style={{ width: "60px", height: "30px" }}
                disabled={isSearchDisabled}
                onClick={handleSearch}
              >
                검색
              </Button>
            </div>
          </Space>
          <Space>
            <div
              id="scrollableDiv2"
              style={{
                width: "1060px",
                height: 300,
                marginLeft: "10px",
                marginTop: "10px",
                marginBottom: "10px",
              }}
            >
              <List
                bordered
                ref={searchListRef}
                style={{
                  height: 300,
                  padding: "10px",
                  overflowY: "auto", // 스크롤바 강제 표시
                  scrollbarWidth: "thin",
                  scrollbarColor: "#888 #f1f1f1",
                }}
                dataSource={filteredSearchData} // 필터링된 검색 결과 데이터
                renderItem={(item) => {
                  // 입력 데이터를 정제하여 스타일 속성 제거
                  const cleanText = (text: string) => {
                    // 스타일 문자열 제거 (예: background-color: yellow; color: black; font-weight: bold;">)
                    return text.replace(/background-color:[^;]+;[^>]+>/g, "");
                  };

                  // 체크된 필터 목록 가져오기
                  const checkedFilters = filterItems
                    .filter((filter) => filter.checked)
                    .map((filter) => filter.filter);

                  // 필터 문자열을 하이라이트하기 위한 함수
                  const highlightText = (text: string) => {
                    if (!checkedFilters.length) return text;

                    // HTML 특수문자를 이스케이프
                    const escapeHTML = (str: string) =>
                      str
                        .replace(/&/g, "&amp;")
                        .replace(/</g, "&lt;")
                        .replace(/>/g, "&gt;")
                        .replace(/"/g, "&quot;")
                        .replace(/'/g, "&#039;");

                    // 입력 텍스트 정제
                    let cleanedText = escapeHTML(cleanText(text));

                    // 필터 문자열을 하이라이트
                    checkedFilters.forEach((filter) => {
                      const regex = new RegExp(`(${escapeHTML(filter)})`, "gi");
                      cleanedText = cleanedText.replace(
                        regex,
                        `<span class="highlight">$1</span>`
                      );
                    });

                    return (
                      <span dangerouslySetInnerHTML={{ __html: cleanedText }} />
                    );
                  };

                  // 정제된 텍스트로 선택 여부 판단
                  const cleanedItem = cleanText(item);

                  return (
                    <List.Item
                      style={{
                        ...listStyle,
                        backgroundColor:
                          selectedItem === item ? "#1890ff" : "transparent",
                        color: selectedItem === item ? "#fff" : "#000",
                      }}
                      onClick={() => handleRowClick(item)}
                    >
                      {highlightText(item)}
                    </List.Item>
                  );
                }}
              />
            </div>
          </Space>
        </div>
      )}
    </>
  );
}

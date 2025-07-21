// micom.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  Typography,
  Divider,
  Space,
  Tabs,
  DatePicker,
  Button,
  List,
  message,
  Spin,
} from "antd";
import { readFile } from "../../api/api";
import Chart from "./chart";
import { extractTime, timeStamp } from "../../utils/common";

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

export default function Micom({ micomFilePath }: MicomProps) {
  const [listData, setListData] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [filteredListData, setFilteredListData] = useState<any[]>([]);
  const scrollableDivRef = useRef<HTMLDivElement>(null);
  const listItemRefs = useRef<{ [key: string]: HTMLDivElement | null }>({}); // 각 List.Item에 대한 ref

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

  // Chart에서 전달된 sno로 포커스 이동
  const handleChartSelect = (sno: string) => {
    const item = listData.find((data) => timeStamp(data) === sno);
    if (item) {
      setSelectedItem(item);
      const itemRef = listItemRefs.current[sno];
      if (itemRef && scrollableDivRef.current) {
        const itemTop = itemRef.offsetTop;
        scrollableDivRef.current.scrollTo({
          top: itemTop - scrollableDivRef.current.offsetHeight / 2, // 리스트 중앙으로 이동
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
  };

  useEffect(() => {
    if (micomFilePath) {
      readFileLn();
    }
  }, [micomFilePath]);

  useEffect(() => {
    if (listData.length > 0) {
      filterLogData(listData);
    }
    setSelectedItem(null);
    if (scrollableDivRef.current) {
      scrollableDivRef.current.scrollTop = 0;
    }
  }, [listData]);

  return (
    <div style={{ width: "100%", padding: "0 8px" }}>
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Space style={{ width: "100%", display: "block" }}>
          <div
            id="scrollableDiv"
            ref={scrollableDivRef}
            style={{
              height: "172px",
              width: "90% !important",
              minWidth: "90%",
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
                width: "100% !important",
                minWidth: "100%",
                backgroundColor: "transparent",
              }}
              dataSource={listData}
              renderItem={(item) => {
                const sno = timeStamp(item);
                return (
                  <List.Item
                    ref={(el) => (listItemRefs.current[sno] = el)} // 각 항목에 ref 설정
                    style={{
                      ...listStyle,
                      backgroundColor:
                        selectedItem === item ? "#1890ff" : "transparent",
                      color: selectedItem === item ? "#fff" : "#000",
                      width: "100% !important",
                    }}
                    onClick={() => handleRowClick(item)}
                  >
                    {item}
                  </List.Item>
                );
              }}
            />
          </div>
        </Space>
        <Space style={{ width: "100%" }}>
          {filteredListData.length > 0 && (
            <Chart
              chartData={filteredListData}
              selectedLog={selectedItem}
              onSelectSno={handleChartSelect} // 콜백 함수 추가
            />
          )}
        </Space>
      </Space>
    </div>
  );
}

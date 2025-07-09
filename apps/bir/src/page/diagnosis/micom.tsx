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

// Props 인터페이스 정의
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
  width: "100%", // List.Item 폭 명시
};

export default function micom({ micomFilePath }: MicomProps) {
  const [listData, setListData] = useState<string[]>([]);
  const [loading, setLoading] = useState(false); // 로딩 상태 추가
  const [selectedItem, setSelectedItem] = useState<string | null>(null); // 선택된 항목 상태 추가
  const [filteredListData, setFilteredListData] = useState<any[]>([]); // 필터링된 데이터 상태 추가
  const scrollableDivRef = useRef<HTMLDivElement>(null); // 스크롤 div 참조

  const readFileLn = async () => {
    try {
      setLoading(true); // API 호출 전에 로딩 시작
      const response = await readFile(micomFilePath);
      setListData(response.fileList);
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    } finally {
      setLoading(false); // API 호출 완료 후 로딩 종료
    }
  };

  // 행 클릭 시 실행되는 함수
  const handleRowClick = (item: string) => {
    // console.log("Clicked item:", item); // 콘솔에 클릭한 항목 출력
    // message.info(`선택한 항목: ${item}`); // 사용자에게 알림 표시
    // 여기에 추가 로직을 구현할 수 있습니다 (예: 상태 업데이트, API 호출 등)
    // console.log("item ::::::::::::: ", item);
    setSelectedItem(item); // 클릭한 항목을 상태에 저장
  };

  // Log 데이터 필터링 및 시간, vel_n 데이터 추출
  const filterLogData = (data: string[]) => {
    const filtered = data
      .filter((item) => item.includes("b +"))
      .map((item) => {
        // 시간 추출
        const time = extractTime(item);

        // 타임스탬프(sno) 추출: "[INFO] [" 다음의 타임스탬프 부분
        const sno = timeStamp(item);

        // 패턴에 따라 dataStartIndex 계산
        const dataStartIndex: number = item.indexOf("b +") + "b +".length;

        // velData 추출
        const velData = item.slice(dataStartIndex).trim().split(" ").slice(6);

        // vel_0, vel_1, ... 키로 매핑, + 기호 제거 후 숫자로 변환
        const velObject: { [key: string]: number } = {};
        velData.forEach((value, index) => {
          velObject[`vel_${index}`] = parseInt(value.replace(/^\+/, ""), 10); // + 제거 후 숫자 변환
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

  // listData 변경 시 필터링
  useEffect(() => {
    if (listData.length > 0) {
      filterLogData(listData);
    }
    setSelectedItem(null); // listData가 갱신될 때 선택된 항목 초기화
    if (scrollableDivRef.current) {
      scrollableDivRef.current.scrollTop = 0; // 스크롤을 맨 위로 초기화
    }
  }, [listData]);

  // filteredListData 변경 시 로그 출력
  //   useEffect(() => {
  //     if (filteredListData.length > 0) {
  //       //   console.log("filteredListData ::::::::::::::: ", filteredListData);
  //       /**
  //        * b +8(Robot_status) +1(EcuInfo.deadFlag) +8(stWheelData.Left.unWheelStatus) +8(stWheelData.Right.unWheelStatus) +3(Lidarinfo) +1788(switch_state)
  //        * +0(LeftNav_Target_Vel) +0(LeftMCU_Target_Vel) +0(LeftMCU_Feedback_vel)
  //        * +0 (leftcurrent | rightcurrent<<8) +0(RightNav_Target_vel) +0(RightMCU_Target_vel) +0(RightMCU_Feedback_vel) +1(Angle) +4815(BatterymA) +3416(BoashAngle)
  //        */
  //     }
  //   }, [filteredListData]);

  return (
    <div style={{ width: "100%", padding: "0 8px" }}>
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Space style={{ width: "100%", display: "block" }}>
          <div
            id="scrollableDiv"
            ref={scrollableDivRef} // ref 추가
            style={{
              height: "172px",
              width: "90% !important", // 강제로 100% 유지
              minWidth: "90%", // 최소 폭을 100%로 설정하여 축소 방지
              overflow: "auto",
              padding: "2px 8px",
              marginLeft: "58px",
              border: "1px solid #000000",
              // backgroundColor: "#F6F5ED",
              position: "relative", // Spin을 중앙에 고정하기 위한 relative 포지션
              boxSizing: "border-box", // padding이 폭에 영향을 주지 않도록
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
                  // backgroundColor: "rgba(255, 255, 255, 0.7)", // 반투명 배경
                  zIndex: 10, // 리스트 위에 표시
                }}
              >
                <Spin />
              </div>
            )}
            <List
              //   header={<div>Header</div>}
              //   footer={<div>Footer</div>}
              style={{
                width: "100% !important", // 강제로 100% 유지
                minWidth: "100%", // 최소 폭 보장
                backgroundColor: "transparent", // 디버깅용
              }}
              dataSource={listData}
              renderItem={(item) => (
                <List.Item
                  style={{
                    ...listStyle,
                    // 선택된 항목일 때 파란색 배경과 흰색 텍스트
                    backgroundColor:
                      selectedItem === item ? "#1890ff" : "transparent",
                    color: selectedItem === item ? "#fff" : "#000",
                    width: "100% !important", // 강제로 100% 유지
                  }}
                  onClick={() => handleRowClick(item)}
                  // 호버 시 색상 반전
                  // 호버 시 파란색 배경과 흰색 텍스트
                  // onMouseEnter={(e) => {
                  //   e.currentTarget.style.backgroundColor = "#1890ff";
                  //   e.currentTarget.style.color = "#fff";
                  // }}
                  // onMouseLeave={(e) => {
                  //   e.currentTarget.style.backgroundColor =
                  //     selectedItem === item ? "#1890ff" : "transparent";
                  //   e.currentTarget.style.color =
                  //     selectedItem === item ? "#fff" : "#000";
                  // }}
                >
                  {item}
                </List.Item>
              )}
            />
          </div>
        </Space>
        <Space style={{ width: "100%" }}>
          {filteredListData.length > 0 && (
            <Chart chartData={filteredListData} selectedLog={selectedItem} />
          )}
        </Space>
      </Space>
    </div>
  );
}

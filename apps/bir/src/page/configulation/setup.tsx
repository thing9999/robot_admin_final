import React, { useState } from "react";
import { Space, Button, Upload, Popconfirm, Tabs } from "antd";
import {
  CloudDownloadOutlined,
  CloudOutlined,
  MinusCircleFilled,
  PlusSquareOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import Sensors from "./sensors";
import Vehicle from "./vehicle";
import Odometry from "./odometry";
import MicomManager from "./micomManager";
import Robot from "./robot";

export default function Setup() {
  const [activeTab, setActiveTab] = useState("1"); // 현재 활성화된 탭 상태 관리
  const [activeTabName, setActiveTabName] = useState("sensors");

  // 탭 변경 시 호출되는 이벤트 핸들러
  const handleTabChange = (key: string) => {
    setActiveTab(key); // 활성화된 탭 업데이트
    // console.log(`탭이 변경되었습니다: ${key}`); // 콘솔에 이벤트 로그 출력

    // 탭별 추가 이벤트 처리 (예: 특정 탭에서 데이터 로드)
    switch (key) {
      case "1":
        // console.log("Sensors 탭이 활성화 되었습니다. 센서 데이터 로드...");
        setActiveTabName("sensors");
        break;
      case "2":
        // console.log("Vehicle 탭이 활성화 되었습니다. 차량 설정 로드...");
        setActiveTabName("vehicle");
        break;
      case "3":
        // console.log(
        //   "Odometry 탭이 활성화 되었습니다. 오도메트리 데이터 로드..."
        // );
        setActiveTabName("odometry");
        break;
      case "4":
        // console.log("MicomManager 탭이 활성화 되었습니다. Mycom 설정 로드...");
        setActiveTabName("mycomManager");
        break;
      default:
        setActiveTabName("sensors");
        break;
    }
  };

  const subItems = [
    {
      key: "1",
      label: "Sensors",
      children: <Sensors />,
      icon: <PlusSquareOutlined />,
    },
    {
      key: "2",
      label: "Vehicle",
      children: <Vehicle />,
      icon: <PlusSquareOutlined />,
    },
    {
      key: "3",
      label: "Odometry",
      children: <Odometry />,
      icon: <PlusSquareOutlined />,
    },
    {
      key: "4",
      label: "Micom",
      children: <MicomManager />,
      icon: <PlusSquareOutlined />,
    },
  ];

  return (
    <>
      <Space
        style={{
          justifyContent: "space-between", // 좌우로 요소 분리
          alignItems: "flex-start", // 상단 정렬
        }}
      >
        <Space direction="vertical" size="middle" style={{ display: "flex" }}>
          <Space>
            <Popconfirm title="적용 하시겠습니까?" okText="Yes" cancelText="No">
              <Button
                icon={<CheckOutlined />}
                type="primary"
                size="large"
                style={{ width: "170px" }}
              >
                APPLY
              </Button>
            </Popconfirm>
            <Button
              icon={<CloudDownloadOutlined />}
              type="primary"
              size="large"
            >
              Download Draft
            </Button>
          </Space>
          <Space
            style={{
              width: "100%",
              alignItems: "flex-start",
            }}
          >
            <Space
              direction="vertical"
              size="middle"
              style={{
                border: "dotted 1px #1677FF",
                padding: "10px 20px 20px 20px",
                borderRadius: "5px",
                width: "90vh",
              }}
            >
              <Tabs
                items={subItems}
                activeKey={activeTab}
                onChange={handleTabChange}
              />
            </Space>
          </Space>
        </Space>
        <Space>
          <Robot activeTabName={activeTabName} />
        </Space>
      </Space>
    </>
  );
}

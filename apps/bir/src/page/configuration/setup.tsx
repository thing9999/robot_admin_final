import React, { useState } from "react";
import { Space, Button, Popconfirm, Tabs } from "antd";
import {
  CloudDownloadOutlined,
  PlusSquareOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import Sensors from "./sensors";
import Vehicle from "./vehicle";
import Odometry from "./odometry";
import MicomManager from "./micomManager";
import Navigation from "./navigation";
import Localization from "./localization";
import Robot from "./robot";

// 고유 키 생성 함수 (예: 타임스탬프 또는 UUID 방식)
const generateUniqueKey = (name: any) =>
  `${name}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export default function Setup() {
  // 탭 데이터와 고유 키를 함께 관리
  const [tabData, setTabData] = useState([
    {
      name: "sensors",
      label: "Sensors",
      component: Sensors,
      key: generateUniqueKey("sensors"),
    },
    {
      name: "vehicle",
      label: "Vehicle",
      component: Vehicle,
      key: generateUniqueKey("vehicle"),
    },
    {
      name: "odometry",
      label: "Motor",
      component: Odometry,
      key: generateUniqueKey("odometry"),
    },
    {
      name: "mycomManager",
      label: "Micom",
      component: MicomManager,
      key: generateUniqueKey("mycomManager"),
    },
    // {
    //   name: "navigation",
    //   label: "Navigation",
    //   component: Navigation,
    //   key: generateUniqueKey("navigation"),
    // },
    {
      name: "localization",
      label: "Localization",
      component: Localization,
      key: generateUniqueKey("localization"),
    },
  ]);
  const [activeTab, setActiveTab] = useState(tabData[0].key); // 초기 활성화 탭 키
  const [activeTabName, setActiveTabName] = useState(tabData[0].name);

  // 탭 변경 시 호출되는 이벤트 핸들러
  const handleTabChange = (key: any) => {
    // 선택된 탭의 이름 찾기
    const selectedTab = tabData.find((tab) => tab.key === key);
    if (!selectedTab) return;

    // 새로운 키 생성
    const newKey = generateUniqueKey(selectedTab.name);

    // 선택된 탭의 키를 새로운 키로 갱신
    setTabData((prev) =>
      prev.map((tab) => (tab.key === key ? { ...tab, key: newKey } : tab))
    );

    // 활성화된 탭과 이름 업데이트
    setActiveTab(newKey);
    setActiveTabName(selectedTab.name);

    // 탭별 추가 이벤트 처리
    // switch (selectedTab.name) {
    //   case "sensors":
    //     console.log("Sensors 탭이 활성화 되었습니다. 센서 데이터 로드...");
    //     break;
    //   case "vehicle":
    //     console.log("Vehicle 탭이 활성화 되었습니다. 차량 설정 로드...");
    //     break;
    //   case "odometry":
    //     console.log(
    //       "Odometry 탭이 활성화 되었습니다. 오도메트리 데이터 로드..."
    //     );
    //     break;
    //   case "mycomManager":
    //     console.log("MicomManager 탭이 활성화 되었습니다. Mycom 설정 로드...");
    //     break;
    //   default:
    //     setActiveTabName("sensors");
    //     break;
    // }
  };

  // subItems 동적 생성
  const subItems = tabData.map((tab) => ({
    key: tab.key,
    label: tab.label,
    children: <tab.component key={`${tab.name}-${tab.key}`} />,
    icon: <PlusSquareOutlined />,
  }));

  return (
    <>
      <Space
        style={{
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Space direction="vertical" size="middle" style={{ display: "flex" }}>
          {/* <Space>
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
          </Space> */}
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

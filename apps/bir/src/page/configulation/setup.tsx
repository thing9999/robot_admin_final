import React from "react";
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

export default function Setup() {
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
  ];

  return (
    <>
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <Space>
          <Popconfirm title="적용 하시겠습니까??" okText="Yes" cancelText="No">
            <Button
              icon={<CheckOutlined />}
              type="primary"
              size="large"
              style={{ width: "170px" }}
            >
              APPLY
            </Button>
          </Popconfirm>
          <Button icon={<CloudDownloadOutlined />} type="primary" size="large">
            Download Draft
          </Button>
        </Space>
        <Space style={{ width: "100%" }}>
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
            <Tabs items={subItems}></Tabs>
          </Space>
          <Space direction="vertical">로봇이미지 삽입(우측)</Space>
        </Space>
      </Space>
    </>
  );
}

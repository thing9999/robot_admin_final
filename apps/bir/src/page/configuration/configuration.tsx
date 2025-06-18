import React, { Children } from "react";
import { Typography, Divider, Space, Tabs } from "antd";
import { MinusCircleFilled } from "@ant-design/icons";
import UpDownload from "./upDownload";
import Setup from "./setup";

export default function Conf() {
  const items = [
    {
      key: "1",
      label: "Upload & Download",
      children: <UpDownload />,
      icon: <MinusCircleFilled />,
    },
    // 에러 나서 주석처리
    // {
    //   key: "2",
    //   label: "Setup",
    //   children: <Setup />,
    //   icon: <MinusCircleFilled />,
    // },
  ];

  return (
    <>
      <Divider
        style={{ borderColor: "#082e5d", fontWeight: "bold" }}
        orientation="left"
      >
        CONFIGURATION
      </Divider>
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <Tabs
          defaultActiveKey="2"
          items={items}
          style={{ fontWeight: "bold" }}
        />
      </Space>
    </>
  );
}

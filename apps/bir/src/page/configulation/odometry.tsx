import React, { useRef, useState } from "react";
import {
  Space,
  message
} from "antd";

import {
  InfoCircleTwoTone
} from "@ant-design/icons";

export default function Odometry() {
  const [messageApi, contextHolder] = message.useMessage();
  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> Odometry
        </div>
      </Space>
    </>
  );
}

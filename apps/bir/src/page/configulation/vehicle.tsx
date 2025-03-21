import React from "react";

import { Space, Card } from "antd";
import { InfoCircleTwoTone } from "@ant-design/icons";

export default function Vehicle() {
  return (
    <>
      <Space style={{ width: "100%" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> The used vehicle type and
          odometry input.
        </div>
      </Space>
    </>
  );
}

import React from "react";
import { Typography, Divider, Space, Tabs, Button, Upload } from "antd";
import {
  InfoCircleTwoTone,
  DownloadOutlined,
  UploadOutlined,
} from "@ant-design/icons";

export default function Maps() {
  return (
    <>
      <Divider
        style={{ borderColor: "#082e5d", fontWeight: "bold" }}
        orientation="left"
      >
        MAPS
      </Divider>
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div
          style={{ paddingLeft: "0px", color: "#ed2432", fontWeight: "bold" }}
        >
          <InfoCircleTwoTone twoToneColor="#ed2432" /> MAPS 에 대한 UX 적용 예정
        </div>
      </Space>
    </>
  );
}

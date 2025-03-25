import React, { useRef, useState } from "react";
import {
  Space,
  Card,
  message,
  Tooltip,
  Form,
  Button,
  Input,
  Switch,
  Typography,
  InputNumber,
  Divider,
  Select,
  Tag,
} from "antd";

import {
  InfoCircleTwoTone,
  QuestionCircleTwoTone,
  PlusCircleTwoTone,
  CloseOutlined,
  CaretRightOutlined,
  MinusCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";

export default function MicomManager() {
  const [messageApi, contextHolder] = message.useMessage();
  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> MycomManager
        </div>
      </Space>
    </>
  );
}

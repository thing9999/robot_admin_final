import React from "react";
import { Divider, Collapse, Switch, Space, Button, Tooltip } from "antd";
import {
  WarningTwoTone,
  CheckCircleTwoTone,
  SunFilled,
  ReloadOutlined,
  StopTwoTone,
  PlayCircleTwoTone,
} from "@ant-design/icons";

export default function State() {
  const statusText = (
    <div>
      <span>
        <PlayCircleTwoTone style={{ marginRight: 8 }} />
        Loading user config successful
        <br />
        <PlayCircleTwoTone style={{ marginRight: 8 }} />
        Configuration is saved permanently.
        <br />
        <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
        Sensor setup validated
        <br />
        <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
        Connected to scanner lidar_1
        <br />
        <StopTwoTone style={{ marginRight: 8 }} twoToneColor="#f70000" />
        Could not load map public/maps/none
        <br />
        <StopTwoTone style={{ marginRight: 8 }} twoToneColor="#f70000" />
        Configuration specifies sensors/codeReader but the required
        functionality is not active because no license was found.
      </span>
    </div>
  );
  return (
    <>
      <Divider
        style={{
          borderColor: "#082e5d",
          fontWeight: "bold",
          marginTop: "0px",
        }}
        orientation="left"
      >
        STATE
      </Divider>
      <Space
        direction="horizontal"
        style={{ paddingBottom: "10px", paddingLeft: "15px" }}
      >
        <SunFilled />
        <span style={{ fontWeight: "bold" }}>Configuration</span>
        <Switch
          checkedChildren="동작중"
          unCheckedChildren="멈춤"
          defaultChecked
        />
        <Tooltip title="현재 상태를 다시 로딩합니다">
          <Button
            type="primary"
            shape="circle"
            icon={<ReloadOutlined />}
            size="small"
          />
        </Tooltip>
      </Space>

      <Collapse
        style={{ fontWeight: "bold" }}
        defaultActiveKey={["1"]}
        items={[
          {
            key: "1",
            label: "Status Messages",
            children: statusText,
          },
        ]}
      />
    </>
  );
}

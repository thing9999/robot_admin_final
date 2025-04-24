import React from "react";
import { Typography, Divider, Space, Tabs, Button, Upload } from "antd";
import {
  InfoCircleTwoTone,
  DownloadOutlined,
  UploadOutlined,
} from "@ant-design/icons";

const buttonStyle: React.CSSProperties = {
  width: "200px",
  height: "50px",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  margin: "8px 0px 8px 0px",
};

export default function Update() {
  return (
    <>
      <Divider
        style={{ borderColor: "#082e5d", fontWeight: "bold" }}
        orientation="left"
      >
        UPDATE SW
      </Divider>
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div
          style={{ paddingLeft: "0px", color: "#ed2432", fontWeight: "bold" }}
        >
          <InfoCircleTwoTone twoToneColor="#ed2432" /> Local directory에 있는
          Firmware를 Remote의 특정 Directory로 전송하고 Update Script를 실행
        </div>
        <div
          style={{
            display: "flex",
            width: "100%",
          }}
        >
          <div
            style={{
              padding: "8px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Space direction="vertical">
              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Micom Manager
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>
              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Device Engine
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Navigation Engine
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Middleware
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    GUI App
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Non-safety MCU
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Safety MCU
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    Wheel Motor
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    C/V Motor
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>

              <Space direction="horizontal">
                <Upload>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    size="large"
                    style={buttonStyle}
                  >
                    I/O Board
                  </Button>
                </Upload>
                <div
                  style={{
                    paddingLeft: "0px",
                    color: "#1677FF",
                    fontWeight: "bold",
                  }}
                >
                  <InfoCircleTwoTone twoToneColor="#1677FF" /> 설명이 들어갑니다
                </div>
              </Space>
            </Space>
          </div>
          {/* <div
            style={{
              width: "50%",
              padding: "8px",
              display: "flex",
              justifyContent: "center",
              margin: "8px 0px 8px 0px",
            }}
          >
            <Space direction="vertical" align="center">
              <Button
                type="primary"
                icon={<UploadOutlined />}
                size="large"
                style={{
                  width: "180px",
                  display: "flex",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  margin: "8px 0px 8px 0px",
                }}
              >
                Non-safety MCU
              </Button>

              <Button
                type="primary"
                icon={<UploadOutlined />}
                size="large"
                style={{
                  width: "180px",
                  display: "flex",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  margin: "8px 0px 8px 0px",
                }}
              >
                Safety MCU
              </Button>

              <Button
                type="primary"
                icon={<UploadOutlined />}
                size="large"
                style={{
                  width: "180px",
                  display: "flex",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  margin: "8px 0px 8px 0px",
                }}
              >
                Wheel Motor
              </Button>

              <Button
                type="primary"
                icon={<UploadOutlined />}
                size="large"
                style={{
                  width: "180px",
                  display: "flex",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  margin: "8px 0px 8px 0px",
                }}
              >
                C/V Motor
              </Button>

              <Button
                type="primary"
                icon={<UploadOutlined />}
                size="large"
                style={{
                  width: "180px",
                  display: "flex",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  margin: "8px 0px 8px 0px",
                }}
              >
                I/O Board
              </Button>
            </Space>
          </div> */}
        </div>
      </Space>
    </>
  );
}

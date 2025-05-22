import React from "react";
import {
  Typography,
  Divider,
  Space,
  Tabs,
  Button,
  Upload,
  List,
  Steps,
} from "antd";
import {
  InfoCircleTwoTone,
  DownloadOutlined,
  FolderOpenOutlined,
  UploadOutlined,
  SoundOutlined,
} from "@ant-design/icons";

const buttonStyle: React.CSSProperties = {
  width: "190px",
  height: "50px",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  margin: "8px 0px 8px 0px",
};

// 예시 데이터 (파일 리스트)
const fileListData = [
  { id: 1, name: "NoneSafetyECU_APP_HV_v1.2.27.bin" },
  { id: 2, name: "NoneSafetyECU_APP_HV_v1.2.26.bin" },
  { id: 3, name: "NoneSafetyECU_APP_HV_v1.2.25.bin" },
  { id: 4, name: "NoneSafetyECU_APP_HV_v1.2.24.bin" },
  { id: 5, name: "NoneSafetyECU_APP_HV_v1.2.23.bin" },
  { id: 6, name: "NoneSafetyECU_APP_HV_v1.2.22.bin" },
  { id: 7, name: "NoneSafetyECU_APP_HV_v1.2.21.bin" },
];

export default function Update() {
  return (
    <>
      <Divider
        style={{ borderColor: "#082e5d", fontWeight: "bold" }}
        orientation="left"
      >
        UPDATE SW
      </Divider>
      <Space
        direction="vertical"
        size="middle"
        style={{ display: "flex", width: "100%", height: "100vh" }}
      >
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
            height: "100%", // 높이 100%로 설정
          }}
        >
          <div
            style={{
              padding: "8px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Space size={50} direction="horizontal">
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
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
                  <Button type="text" danger>
                    폴더 보기
                  </Button>
                </Space>
              </Space>

              <div
                style={{
                  width: "500px", // 이미지에서 보이는 박스 너비에 맞게 설정
                  height: "500px", // 버튼 목록 높이에 맞게 설정
                  backgroundColor: "#E4E9EC", // 배경색 적용
                  border: "1px solid #000", // 테두리 추가
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "flex-start", // 상단 정렬 유지
                  justifyContent: "flex-start", // 좌측 정렬로 변경
                  overflow: "auto",
                  paddingLeft: "16px", // 내부 요소가 좌측에 붙지 않도록 약간의 패딩 추가
                }}
              >
                <Space direction="vertical">
                  <div
                    style={{
                      marginTop: "20px",
                      marginLeft: "2px",
                      marginBottom: "10px",
                      fontSize: "15px",
                      fontWeight: "bold",
                      width: "440px",
                    }}
                  >
                    <FolderOpenOutlined />
                    <span style={{ paddingLeft: "6px" }}>
                      MicomManager(폴더명이 되어야 함)
                    </span>
                  </div>
                  <List
                    style={{ width: "100%", paddingLeft: "10px" }}
                    dataSource={fileListData}
                    renderItem={(item) => (
                      <List.Item
                        actions={[
                          <Button
                            type="primary"
                            // icon={<DownloadOutlined />}/
                            size="small"
                            onClick={() => console.log(`Download ${item.name}`)}
                          >
                            삭제
                          </Button>,
                          <Button
                            type="primary"
                            // icon={<DownloadOutlined />}/
                            size="small"
                            onClick={() => console.log(`Download ${item.name}`)}
                          >
                            실행
                          </Button>,
                        ]}
                      >
                        {item.name}
                      </List.Item>
                    )}
                  />
                </Space>
              </div>

              <div
                style={{
                  border: "1px solid #000", // 테두리 추가
                  borderRadius: "10px",
                  padding: "20px",
                  width: "600px",
                  height: "720px",
                  overflow: "auto",
                }}
              >
                <div
                  style={{
                    paddingTop: "10px",
                    paddingBottom: "10px",
                    paddingLeft: "10px",
                    marginBottom: "20px",
                    // borderBottom: "dotted 1px #E4E9EC",
                    fontWeight: "bold",
                    background: "#E4E9EC",
                  }}
                >
                  <SoundOutlined /> Update 상태
                </div>
                <Steps
                  direction="vertical"
                  size="small"
                  current={1}
                  items={[
                    { title: "Finished", description: "This is description" },
                    {
                      title: "In Progress",
                      description: "This is description",
                    },
                    {
                      title: "Waiting",
                      description: "This is description",
                    },
                  ]}
                />
              </div>

              {/* <Space direction="vertical">
                <Space direction="horizontal">
                  <div>asdfdf</div>
                </Space>
              </Space> */}
            </Space>
          </div>
        </div>
      </Space>
    </>
  );
}

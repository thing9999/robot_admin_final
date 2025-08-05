import React, { useState } from "react";
import {
  Typography,
  Divider,
  Space,
  Tabs,
  DatePicker,
  Button,
  List,
  message,
  Spin,
  Popconfirm,
} from "antd";
import type { GetProps } from "antd";
import {
  InfoCircleTwoTone,
  DownloadOutlined,
  UploadOutlined,
  ClockCircleOutlined,
  FileZipOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

import {
  getMicomLogs,
  getNaviLogs,
  getStatus,
  zipDownload,
} from "../../api/api";
import Micom from "./micom";
import Navi from "./navi";
import { bytesToTrans, formatDate } from "../../utils/common";

const buttonStyle: React.CSSProperties = {
  width: "210px",
  height: "50px",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  margin: "8px 0px 8px 0px",
};

const buttonColoredStyle: React.CSSProperties = {
  width: "210px",
  height: "50px",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  margin: "8px 0px 8px 0px",
  background: "#C23FB8",
};

type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;

const range = (start: number, end: number) => {
  const result = [];
  for (let i = start; i < end; i++) {
    result.push(i);
  }
  return result;
};

const disabledDate: RangePickerProps["disabledDate"] = (current) => {
  // Can not select days before today and today
  return current && current < dayjs().endOf("day");
};

const disabledDateTime = () => ({
  disabledHours: () => range(0, 24).splice(4, 20),
  disabledMinutes: () => range(30, 60),
  disabledSeconds: () => [55, 56],
});

export default function Diagnosis() {
  const [messageApi, contextHolder] = message.useMessage();
  // 시작 날짜와 종료 날짜를 상태로 관리
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(null);

  const [logs, setLogs] = useState<string[]>([]); // 로그 파일 정보
  const [logsInfo, setLogosInfo] = useState<any[]>([]); // 로그 데이터 정보
  const [loading, setLoading] = useState(false); // 로딩 상태 추가
  const [type, setType] = useState<string>("");
  const [micomFilePath, setMicomFilePath] = useState<string>("");
  const [naviFilePath, setNaviFilePath] = useState<string>("");

  // Log Search 버튼 클릭 시 호출되는 함수
  const logSearch = async (type: string) => {
    setType(type); // type 상태 업데이트
    // 시작 날짜와 종료 날짜가 모두 입력되었는지 확인
    if (startDate && endDate) {
      // 종료 날짜가 시작 날짜보다 작은지 확인
      if (endDate.isBefore(startDate)) {
        messageApi.warning("종료 날짜는 시작 날짜 이전으로 선택될 수 없습니다"); // 날짜 미입력 시 경고
        return; // 함수 실행 중단
      }
    }

    try {
      setLoading(true); // API 호출 전에 로딩 시작

      if (type === "micom") {
        const response = await getMicomLogs(startDate, endDate);
        // API 응답에서 파일 리스트 추출 (응답 형식이 { success: boolean, files: [] }라고 가정)
        if (response.success) {
          const fileNames = response.files.map((file: any) => file.fileName);
          setLogosInfo(response.files);
          setLogs(fileNames);
        } else {
          console.error("Failed to fetch logs:", response.message);
          alert(response.message);
        }
      } else if (type === "navi") {
        const response = await getNaviLogs(startDate, endDate);
        console.log("response ::::::::::::::: ", response);
        if (response.success) {
          const folderNames = response.subfolders.map(
            (folder: any) => folder.folderName
          );
          setLogosInfo(response.subfolders);
          setLogs(folderNames);
        } else {
          console.error("Failed to fetch logs:", response.message);
          alert(response.message);
        }
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    } finally {
      setLoading(false); // API 호출 완료 후 로딩 종료
    }
  };

  // [Download Micom Log], [Download Navi Log] 버튼 클릭시 zip download
  const logMultiDownload = async (flag: string) => {
    setLoading(true); // API 호출 전에 로딩 시작
    try {
      let paths = [];
      if (flag === "micom") {
        paths = logsInfo.map((file: any) => file.fullPath);
      } else {
        paths = logsInfo.map((file: any) => file.folderPath);
      }
      await zipDownload(flag, paths);
    } catch (error) {
      console.error("Error Download logs:", error);
      alert(error);
    } finally {
      setLoading(false); // API 호출 완료 후 로딩 종료
    }
  };

  // single Download
  const logSingleDownload = async (flag: string, path: string) => {
    setLoading(true);
    try {
      let paths: string[] = [];
      paths.push(path);
      console.log("paths ::::::::::::::: ", paths);
      await zipDownload(flag, paths);
    } catch (error) {
      console.error("Error Download logs:", error);
      alert(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Divider
        style={{ borderColor: "#082e5d", fontWeight: "bold" }}
        orientation="left"
      >
        DIAGNOSIS
      </Divider>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div
          style={{ paddingLeft: "0px", color: "#ed2432", fontWeight: "bold" }}
        >
          <InfoCircleTwoTone twoToneColor="#ed2432" /> 해당 메뉴에 대한 설명이
          필요합니다
        </div>
        <div
          style={{
            display: "flex",
            width: "100%",
          }}
        >
          <div
            style={{
              width: "400px",
              padding: "8px",
              minWidth: "500px",
            }}
          >
            <Space direction="vertical">
              <Space direction="horizontal" size={30}>
                <Space direction="vertical">
                  <span>
                    <ClockCircleOutlined /> Start date to collect log
                  </span>
                  <DatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    // disabledDate={disabledDate}
                    // disabledTime={disabledDateTime}
                    showTime={{ defaultValue: dayjs("00:00:00", "HH:mm:ss") }}
                    onChange={(date) => setStartDate(date)} // 시작 날짜 변경 시 상태 업데이트
                  />
                </Space>
                <Space direction="vertical">
                  <span>
                    <ClockCircleOutlined /> End date to collect log
                  </span>
                  <DatePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    // disabledDate={disabledDate}
                    // disabledTime={disabledDateTime}
                    showTime={{ defaultValue: dayjs("00:00:00", "HH:mm:ss") }}
                    onChange={(date) => setEndDate(date)} // 종료 날짜 변경 시 상태 업데이트
                  />
                </Space>
              </Space>
              <Divider style={{ marginTop: "16px", marginBottom: "10px" }} />
              <Space direction="horizontal" size={30}>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  size="large"
                  style={buttonStyle}
                  onClick={() => logSearch("micom")}
                >
                  Micom Log
                </Button>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  size="large"
                  style={buttonStyle}
                  onClick={() => logSearch("navi")}
                >
                  Navi Log
                </Button>
              </Space>
              <Space direction="horizontal" size={30}>
                <Popconfirm
                  title="다운로드 경고"
                  description="파일 갯수가 많을 경우 압축 시간이 오래 걸릴 수 있습니다"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => {
                    logMultiDownload("micom");
                  }}
                >
                  <Button
                    type="primary"
                    icon={<FileZipOutlined />}
                    size="large"
                    style={buttonColoredStyle}
                    disabled={type !== "micom" || logs.length === 0}
                    // onClick={() => {
                    //   logMultiDownload("micom");
                    // }}
                  >
                    Download Micom Log
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="다운로드 경고"
                  description="파일 갯수가 많을 경우 압축 시간이 오래 걸릴 수 있습니다"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => {
                    logMultiDownload("navi");
                  }}
                >
                  <Button
                    type="primary"
                    icon={<FileZipOutlined />}
                    size="large"
                    style={buttonColoredStyle}
                    disabled={type !== "navi" || logs.length === 0}
                    // onClick={() => {
                    //   logMultiDownload("navi");
                    // }}
                  >
                    Download Navi Log
                  </Button>
                </Popconfirm>
              </Space>
              <Divider style={{ marginTop: "10px", marginBottom: "20px" }} />
              <Space>
                <Spin spinning={loading}>
                  {type === "micom" && (
                    <List
                      size="small"
                      bordered
                      dataSource={logsInfo}
                      renderItem={(item) => (
                        <List.Item
                          actions={[
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => {
                                logSingleDownload("micom", item.fullPath);
                              }}
                            >
                              다운
                            </Button>,
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => {
                                setMicomFilePath(item.fullPath);
                              }}
                            >
                              실행
                            </Button>,
                          ]}
                        >
                          {/* {item.fileName} */}
                          <List.Item.Meta
                            title={item.fileName}
                            description={
                              <span style={{ fontSize: "12px" }}>
                                생성일 : {formatDate(item.created)}, 용량 :{" "}
                                {bytesToTrans(item.size)}
                              </span>
                            }
                          />
                        </List.Item>
                      )}
                      style={{
                        width: "450px",
                        maxHeight: "440px",
                        overflowY: "auto", // 스크롤바 강제 표시
                        scrollbarWidth: "thin",
                        scrollbarColor: "#888 #f1f1f1",
                        backgroundColor: "#E4E9EC",
                        // border: "solid 1px #000",
                        padding: "8px 0px",
                      }}
                    />
                  )}

                  {type === "navi" && (
                    <List
                      size="small"
                      bordered
                      dataSource={logsInfo}
                      renderItem={(item) => (
                        <List.Item
                          actions={[
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => {
                                logSingleDownload("navi", item.folderPath);
                              }}
                            >
                              다운
                            </Button>,
                            // <Button
                            //   size="small"
                            //   type="primary"
                            //   onClick={() => {
                            //     setNaviFilePath(item.folderPath);
                            //     // TODO: feat 김강욱:  실행 /중지 토글 버튼으로 sh 스크립트 실행 중지 기능까지 구현
                            //   }}
                            // >
                            //   실행
                            // </Button>,
                          ]}
                        >
                          {/* {item.fileName} */}
                          <List.Item.Meta
                            title={item.folderName}
                            description={
                              <span style={{ fontSize: "12px" }}>
                                생성일 : {formatDate(item.created)}, 용량 :{" "}
                                {bytesToTrans(item.totalSize)}
                              </span>
                            }
                          />
                        </List.Item>
                      )}
                      style={{
                        width: "450px",
                        maxHeight: "440px",
                        overflowY: "auto", // 스크롤바 강제 표시
                        scrollbarWidth: "thin",
                        scrollbarColor: "#888 #f1f1f1",
                        backgroundColor: "#E4E9EC",
                        // border: "solid 1px #000",
                        padding: "8px 0px",
                      }}
                    />
                  )}
                </Spin>
              </Space>
            </Space>
          </div>
          <div
            style={{
              padding: "0px",
              flex: "1", // 나머지 공간 채우기
              minWidth: "300px", // Micom 영역 최소 너비
              flexShrink: 0, // 축소 방지
            }}
          >
            {/* {type === "micom" && filePath && <Micom filePath={filePath} />}
            {type === "navi" && <Navi filePath={filePath} />} */}
            <div
              style={{
                display: type === "micom" && micomFilePath ? "block" : "none",
              }}
            >
              <Micom micomFilePath={micomFilePath} />
            </div>
            <div
              style={{
                display: type === "navi" && naviFilePath ? "block" : "none",
              }}
            >
              <Navi naviFilePath={naviFilePath} />
            </div>
          </div>
        </div>
      </Space>
    </>
  );
}

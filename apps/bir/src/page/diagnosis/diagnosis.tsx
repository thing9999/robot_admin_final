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

import { getLogs, getNaviLogs, getStatus } from "../../api/api";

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

const data = [
  "ros2bag_2024-03-12.18:25:28",
  "ros2bag_2024-03-15.14:08:59",
  "ros2bag_2024-03-28.16:14:50",
  "ros2bag_2024-03-29.11:13:15",
  "ros2bag_2024-03-29.15:05:11",
  "ros2bag_2024-04-01.14:26:38",
  "ros2bag_2024-03-12.18:27:18",
  "ros2bag_2024-03-15.14:10:36",
  "ros2bag_2024-03-29.09:58:27",
  "ros2bag_2024-03-29.11:13:49",
  "ros2bag_2024-03-29.15:07:16",
  "ros2bag_2024-04-01.14:27:25",
  "ros2bag_2024-03-12.18:31:15",
  "ros2bag_2024-03-15.14:13:17",
  "ros2bag_2024-03-29.10:01:29",
  "ros2bag_2024-03-29.11:14:16",
  "ros2bag_2024-03-29.15:08:01",
  "ros2bag_2024-04-01.14:29:30",
  "ros2bag_2024-03-12.18:33:07",
  "ros2bag_2024-03-15.14:15:00",
  "ros2bag_2024-03-29.10:01:58",
  "ros2bag_2024-03-29.11:14:47",
  "ros2bag_2024-03-29.15:08:17",
  "ros2bag_2024-04-01.14:29:59",
  "ros2bag_2024-03-12.18:37:04",
  "ros2bag_2024-03-15.14:16:29",
  "ros2bag_2024-03-29.10:18:05",
  "ros2bag_2024-03-29.11:15:13",
  "ros2bag_2024-03-29.15:08:45",
  "ros2bag_2024-04-01.14:30:29",
  "ros2bag_2024-03-12.18:38:19",
  "ros2bag_2024-03-15.14:17:59",
  "ros2bag_2024-03-29.10:21:44",
  "ros2bag_2024-03-29.11:16:08",
  "ros2bag_2024-03-29.15:09:14",
  "ros2bag_2024-04-01.14:30:54",
  "ros2bag_2024-03-12.18:38:54",
  "ros2bag_2024-03-15.14:19:41",
  "ros2bag_2024-03-29.10:22:18",
  "ros2bag_2024-03-29.11:16:36",
  "ros2bag_2024-03-29.15:09:40",
  "ros2bag_2024-04-01.14:31:25",
  "ros2bag_2024-03-12.19:12:26",
  "ros2bag_2024-03-15.14:21:06",
  "ros2bag_2024-03-29.10:25:47",
  "ros2bag_2024-03-29.11:17:06",
  "ros2bag_2024-03-29.15:10:11",
  "ros2bag_2024-04-01.14:31:51",
  "ros2bag_2024-03-12.19:15:11",
  "ros2bag_2024-03-15.14:23:54",
  "ros2bag_2024-03-29.10:26:12",
  "ros2bag_2024-03-29.11:17:31",
  "ros2bag_2024-03-29.15:10:51",
  "ros2bag_2024-04-01.14:32:21",
  "ros2bag_2024-03-12.19:16:56",
  "ros2bag_2024-03-15.14:28:16",
  "ros2bag_2024-03-29.10:30:03",
  "ros2bag_2024-03-29.11:18:07",
  "ros2bag_2024-03-29.15:11:22",
  "ros2bag_2024-04-01.14:32:46",
  "ros2bag_2024-03-12.19:18:35",
  "ros2bag_2024-03-15.14:29:30",
  "ros2bag_2024-03-29.10:30:34",
  "ros2bag_2024-03-29.11:18:37",
  "ros2bag_2024-03-29.15:11:48",
  "ros2bag_2024-04-01.14:33:17",
  "ros2bag_2024-03-12.19:20:18",
  "ros2bag_2024-03-15.14:30:46",
  "ros2bag_2024-03-29.10:31:06",
  "ros2bag_2024-03-29.11:19:07",
  "ros2bag_2024-03-29.15:12:30",
  "ros2bag_2024-04-01.14:33:44",
  "ros2bag_2024-03-12.19:23:37",
  "ros2bag_2024-03-15.14:35:27",
  "ros2bag_2024-03-29.10:33:03",
  "ros2bag_2024-03-29.11:19:32",
  "ros2bag_2024-03-29.15:12:59",
  "ros2bag_2024-04-01.14:34:13",
  "ros2bag_2024-03-12.19:27:09",
  "ros2bag_2024-03-15.14:36:22",
  "ros2bag_2024-03-29.10:35:23",
  "ros2bag_2024-03-29.11:20:04",
  "ros2bag_2024-03-29.15:13:30",
  "ros2bag_2024-04-01.14:34:38",
  "ros2bag_2024-03-12.19:29:07",
  "ros2bag_2024-03-15.14:38:00",
  "ros2bag_2024-03-29.10:35:51",
  "ros2bag_2024-03-29.11:20:32",
  "ros2bag_2024-03-29.15:13:43",
  "ros2bag_2024-04-01.14:35:40",
  "ros2bag_2024-03-12.19:31:47",
  "ros2bag_2024-03-15.14:41:00",
  "ros2bag_2024-03-29.10:37:13",
  "ros2bag_2024-03-29.11:21:03",
  "ros2bag_2024-03-29.15:13:46",
  "ros2bag_2024-04-01.14:36:07",
  "ros2bag_2024-03-12.19:33:16",
  "ros2bag_2024-03-18.17:48:21",
  "ros2bag_2024-03-29.10:40:06",
  "ros2bag_2024-03-29.11:21:30",
  "ros2bag_2024-03-29.15:15:25",
  "ros2bag_2024-04-01.14:36:47",
  "ros2bag_2024-03-12.19:35:45",
  "ros2bag_2024-03-18.17:49:47",
  "ros2bag_2024-03-29.10:40:36",
  "ros2bag_2024-03-29.11:25:13",
  "ros2bag_2024-03-29.15:17:06",
  "ros2bag_2024-04-01.14:37:12",
  "ros2bag_2024-03-12.19:42:13",
  "ros2bag_2024-03-18.17:51:05",
  "ros2bag_2024-03-29.10:41:07",
  "ros2bag_2024-03-29.11:25:43",
  "ros2bag_2024-03-29.15:17:36",
  "ros2bag_2024-04-01.14:37:45",
  "ros2bag_2024-03-12.19:43:32",
  "ros2bag_2024-03-18.17:52:23",
  "ros2bag_2024-03-29.10:41:33",
  "ros2bag_2024-03-29.11:26:12",
  "ros2bag_2024-03-29.15:18:03",
  "ros2bag_2024-04-01.14:38:13",
  "ros2bag_2024-03-13.09:42:22",
  "ros2bag_2024-03-18.17:54:24",
  "ros2bag_2024-03-29.10:42:42",
  "ros2bag_2024-03-29.11:26:38",
  "ros2bag_2024-03-29.15:18:36",
  "ros2bag_2024-04-01.14:38:43",
  "ros2bag_2024-03-13.09:49:45",
  "ros2bag_2024-03-18.17:56:13",
  "ros2bag_2024-03-29.10:43:10",
  "ros2bag_2024-03-29.11:27:34",
  "ros2bag_2024-03-29.15:19:06",
  "ros2bag_2024-04-01.14:42:11",
  "ros2bag_2024-03-13.09:51:35",
  "ros2bag_2024-03-18.17:57:23",
  "ros2bag_2024-03-29.10:43:41",
  "ros2bag_2024-03-29.11:28:02",
  "ros2bag_2024-03-29.15:19:35",
  "ros2bag_2024-04-01.14:45:29",
  "ros2bag_2024-03-13.09:53:17",
  "ros2bag_2024-03-18.17:58:29",
  "ros2bag_2024-03-29.10:44:27",
  "ros2bag_2024-03-29.11:28:32",
  "ros2bag_2024-03-29.15:20:01",
  "ros2bag_2024-04-01.14:46:11",
  "ros2bag_2024-03-13.09:58:47",
  "ros2bag_2024-03-18.18:01:37",
  "ros2bag_2024-03-29.10:54:02",
  "ros2bag_2024-03-29.11:28:57",
  "ros2bag_2024-03-29.15:20:32",
  "ros2bag_2024-04-01.14:46:42",
  "ros2bag_2024-03-13.10:00:24",
  "ros2bag_2024-03-18.18:03:24",
  "ros2bag_2024-03-29.10:54:31",
  "ros2bag_2024-03-29.11:30:53",
  "ros2bag_2024-03-29.15:20:58",
  "ros2bag_2024-04-01.14:47:06",
  "ros2bag_2024-03-13.13:34:11",
  "ros2bag_2024-03-18.18:05:05",
  "ros2bag_2024-03-29.10:55:02",
  "ros2bag_2024-03-29.11:31:20",
  "ros2bag_2024-03-29.15:21:28",
  "ros2bag_2024-04-01.14:47:56",
  "ros2bag_2024-03-13.13:37:39",
  "ros2bag_2024-03-18.18:06:21",
  "ros2bag_2024-03-29.10:55:35",
  "ros2bag_2024-03-29.11:31:50",
  "ros2bag_2024-03-29.15:21:53",
  "ros2bag_2024-04-01.14:48:23",
  "ros2bag_2024-03-13.13:39:55",
  "ros2bag_2024-03-18.18:08:18",
  "ros2bag_2024-03-29.10:56:20",
  "ros2bag_2024-03-29.11:32:14",
  "ros2bag_2024-03-29.15:22:46",
  "ros2bag_2024-04-01.14:48:54",
];

export default function Diagnosis() {
  const [messageApi, contextHolder] = message.useMessage();
  // 시작 날짜와 종료 날짜를 상태로 관리
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(null);

  const [logs, setLogs] = useState<string[]>([]); // 로그 데이터를 저장하는 상태
  const [loading, setLoading] = useState(false); // 로딩 상태 추가

  // Log Search 버튼 클릭 시 호출되는 함수
  const logSearch = async (type: string) => {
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
        const response = await getLogs(startDate, endDate);
        // API 응답에서 파일 리스트 추출 (응답 형식이 { success: boolean, files: [] }라고 가정)
        if (response.success) {
          // 시작 날짜와 종료 날짜가 모두 선택된 경우에만 필터링
          // const filteredFiles =
          //   startDate && endDate
          //     ? response.files.filter((file: any) => {
          //         const createdDate = dayjs(file.created); // 생성일 파싱
          //         return (
          //           createdDate.isAfter(startDate.startOf("day")) &&
          //           createdDate.isBefore(endDate.endOf("day"))
          //         );
          //       })
          //     : response.files; // 날짜 미선택 시 모든 파일 반환

          const fileNames = response.files.map((file: any) => file.name);
          setLogs(fileNames);
        } else {
          console.error("Failed to fetch logs:", response.message);
        }
      } else if (type === "navi") {
        const response = await getNaviLogs(startDate, endDate);
        if (response.success) {
          const fileNames = response.db3Files.map((file: any) => file.fileName);
          setLogs(fileNames);
        } else {
          console.error("Failed to fetch logs:", response.message);
        }
        // console.log("navi.response ::::::: ", response);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoading(false); // API 호출 완료 후 로딩 종료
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
              width: "40%",
              padding: "8px",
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
                <Button
                  type="primary"
                  icon={<FileZipOutlined />}
                  size="large"
                  style={buttonColoredStyle}
                >
                  Download Micom Log
                </Button>
                <Button
                  type="primary"
                  icon={<FileZipOutlined />}
                  size="large"
                  style={buttonColoredStyle}
                >
                  Download Navi Log
                </Button>
              </Space>
              <Divider style={{ marginTop: "10px", marginBottom: "20px" }} />
              <Space>
                <Spin spinning={loading}>
                  <List
                    size="small"
                    // header={<div>전체 [00] 개가 검색되었습니다</div>}
                    //   footer={<div>Footer</div>}
                    bordered
                    dataSource={logs}
                    renderItem={(item) => (
                      <List.Item
                        actions={[
                          <Button
                            type="primary"
                            onClick={() => console.log(`Clicked for ${item}`)}
                          >
                            실행
                          </Button>,
                        ]}
                      >
                        {item}
                      </List.Item>
                    )}
                    style={{
                      width: "450px",
                      maxHeight: "440px",
                      overflow: "auto",
                    }}
                  />
                </Spin>
              </Space>
            </Space>
          </div>
          <div
            style={{
              padding: "8px",
            }}
          >
            {/* {우측화면} */}
          </div>
        </div>
      </Space>
    </>
  );
}

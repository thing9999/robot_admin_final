import React, { useState } from "react";
import type { UploadFile, UploadProps } from "antd";
import {
  Space,
  Button,
  Upload,
  Popconfirm,
  Card,
  message,
  Modal,
  Spin,
} from "antd";
import {
  CloudUploadOutlined,
  CloudDownloadOutlined,
  CloudOutlined,
  InfoCircleTwoTone,
  BorderOuterOutlined,
  HeatMapOutlined,
  RadiusUpleftOutlined,
  CheckCircleTwoTone,
  ExclamationCircleTwoTone,
} from "@ant-design/icons";
import styled from "styled-components";
import { uploadFiles, zipConfigDownload, serviceExecute } from "../../api/api"; // uploadFiles 함수 가져오기

const CardDiv = styled.div`
  display: flex;
  flex-direction: row;
  gap: 16px;
  align-items: flex-start;
`;

const CardMemberDiv = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
  padding: 10px 0px;
`;

const CardFontDiv = styled.div`
  color: red;
`;

const LeftAlignedButton = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
  width: 210px;
  padding-left: 12px;
`;

const MAX_FILE_CNT = -20;

export default function UpDownload() {
  const [messageApi, contextHolder] = message.useMessage();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [pendingFiles, setPendingFiles] = useState<UploadFile[]>([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [currentService, setCurrentService] = useState<string | null>(null);
  const [restartStatus, setRestartStatus] = useState<
    "pending" | "success" | "error" | "timeout" | "success&restart"
  >("pending"); // 재시작 상태에 타임아웃 추가
  const [popconfirmOpen, setPopconfirmOpen] = useState<{
    [key: string]: boolean;
  }>({
    micom: false,
    navi: false,
    device: false,
    webapp: false,
  });

  const handleChange: UploadProps["onChange"] = (info) => {
    let newFileList = [...info.fileList];
    newFileList = newFileList.slice(MAX_FILE_CNT); // 최대 20개 파일로 제한
    newFileList = newFileList.map((file) => {
      if (file.response) {
        file.url = file.response.url;
      }
      return file;
    });
    setFileList(newFileList);
    setPendingFiles(newFileList);
  };

  const handleConfirmUpload = async () => {
    if (pendingFiles.length > 0) {
      try {
        const files = pendingFiles.map((file) => file.originFileObj as File);
        const response = await uploadFiles(files);

        // const newFiles = response.files.map((file: any) => ({
        //   uid: file.filename,
        //   name: file.originalname,
        //   status: "done",
        //   url: file.path,
        // }));

        // setFileList((prev) => {
        //   const updatedList = [...prev, ...newFiles].slice(MAX_FILE_CNT);
        //   return updatedList;
        // });

        setFileList([]);

        messageApi.success("파일이 성공적으로 업로드되었습니다.");
      } catch (error: any) {
        messageApi.error(
          error.message || "파일 업로드 중 오류가 발생했습니다."
        );
        console.error("Upload error:", error);
      } finally {
        setPendingFiles([]);
        setShowConfirm(false);
      }
    }
  };

  const handleCancelUpload = () => {
    setPendingFiles([]);
    setFileList([]);
    setShowConfirm(false); // 취소 시 Popconfirm 닫기
  };

  const handleBeforeUpload = (file: UploadFile) => {
    setPendingFiles((prev) => {
      return [...prev, file];
    });
    setShowConfirm(true);
    return false;
  };

  const handleDownloadConfig = async () => {
    try {
      await zipConfigDownload("config");
      messageApi.success("Config 파일이 성공적으로 다운로드되었습니다.");
    } catch (error: any) {
      messageApi.error("Config 파일 다운로드 중 오류가 발생했습니다.");
      console.error("Download error:", error);
    }
  };

  const handleDownloadExampleConfig = async () => {
    try {
      await zipConfigDownload("example");
      messageApi.success(
        "Example Config 파일이 성공적으로 다운로드되었습니다."
      );
    } catch (error: any) {
      messageApi.error("Example Config 파일 다운로드 중 오류가 발생했습니다.");
      console.error("Download error:", error);
    }
  };

  const handleRestartService = async (serviceName: string) => {
    setPopconfirmOpen((prev) => ({ ...prev, [serviceName]: false }));
    setCurrentService(serviceName);
    setIsModalVisible(true);
    setIsRestarting(true);
    setRestartStatus("pending");

    try {
      const response = await serviceExecute(serviceName);
      if (response.success) {
        if (serviceName === "valkey") {
          setRestartStatus("success&restart");
        } else {
          setRestartStatus("success");
        }
      } else {
        setRestartStatus("error");
      }
    } catch (error: any) {
      if (error.message === "timeout") {
        setRestartStatus("timeout");
      } else {
        setRestartStatus("error");
      }
      console.error(`Restart ${serviceName} error:`, error);
    } finally {
      setIsRestarting(false);
    }
  };

  const props: UploadProps = {
    onChange: handleChange,
    multiple: true,
    beforeUpload: handleBeforeUpload, // 파일 선택 시 호출
    showUploadList: false, // 파일 목록 표시 비활성화
  };

  const handleModalOk = () => {
    setIsModalVisible(false);
    setCurrentService(null);
    setRestartStatus("pending");
  };

  const serviceButtons = [
    { name: "micom_container", label: "Micom" },
    { name: "navi_container", label: "Navi" },
    { name: "device_bringup_container", label: "Device Bringup" },
    { name: "valkey", label: "Webapp" },
  ];

  const serviceLabels: { [key: string]: string } = {
    micom_container: "Micom",
    navi_container: "Navi",
    device_bringup_container: "Device Bringup",
    valkey: "Webapp",
  };

  // Modal 메시지 결정 함수
  const getModalMessage = () => {
    console.log("currentSErvice :::: ", currentService);
    if (currentService) {
      // 서비스 재시작 관련 메시지
      if (isRestarting) {
        return `현재 "${serviceLabels[currentService]}" 서비스를 재시작 중입니다`;
      }
      console.log("restartStatus :::: ", restartStatus);
      if (restartStatus === "success") {
        return `"${serviceLabels[currentService]}" 서비스가 성공적으로 재시작 되었습니다.`;
      }
      if (restartStatus === "success&restart") {
        return `"${serviceLabels[currentService]}" 서비스가 5초 후 적용됩니다`;
      }
      if (restartStatus === "timeout") {
        return `"${serviceLabels[currentService]}" 서비스 재시작 요청이 100초 내에 응답하지 않았습니다.`;
      }
      return `"${serviceLabels[currentService]}" 서비스 재시작 중 오류가 발생했습니다.`;
    } else {
      // 파일 업로드/다운로드 관련 메시지
      if (restartStatus === "success") {
        return "작업이 성공적으로 완료되었습니다.";
      }
      return "작업 중 오류가 발생했습니다.";
    }
  };

  return (
    <>
      {contextHolder}
      <Space direction="vertical">
        <CardDiv>
          <Card
            title={
              <Space>
                <BorderOuterOutlined />
                CONFIG FILE's
              </Space>
            }
            style={{ width: 760 }}
          >
            <CardMemberDiv>
              <Upload {...props} fileList={fileList}>
                <LeftAlignedButton
                  icon={<CloudUploadOutlined />}
                  type="primary"
                  size="large"
                  style={{ width: "200px" }}
                  disabled={showConfirm} // Popconfirm 표시 중에는 버튼 비활성화
                >
                  Upload Config File
                </LeftAlignedButton>
              </Upload>
              {showConfirm && (
                <Popconfirm
                  title="업로드 하시겠습니까?"
                  okText="확인"
                  cancelText="취소"
                  onConfirm={handleConfirmUpload}
                  onCancel={handleCancelUpload}
                  open={showConfirm}
                >
                  <span style={{ display: "none" }} /> {/* 트리거용 빈 요소 */}
                </Popconfirm>
              )}
              <CardFontDiv>
                <InfoCircleTwoTone twoToneColor="#ed2432" /> Config 파일 멀티
                업로드를 지원합니다.
              </CardFontDiv>
            </CardMemberDiv>
            <CardMemberDiv>
              <Popconfirm
                title="다운로드 하시겠습니까?"
                okText="확인"
                cancelText="취소"
                onConfirm={handleDownloadConfig}
              >
                <LeftAlignedButton
                  icon={<CloudDownloadOutlined />}
                  type="primary"
                  size="large"
                  style={{ width: "200px" }}
                >
                  Download Config
                </LeftAlignedButton>
              </Popconfirm>
              <CardFontDiv>
                <InfoCircleTwoTone twoToneColor="#ed2432" /> Config 파일 전체를
                zip 파일로 다운로드 합니다.
              </CardFontDiv>
            </CardMemberDiv>
            <CardMemberDiv>
              <Popconfirm
                title="다운로드 하시겠습니까?"
                okText="확인"
                cancelText="취소"
                onConfirm={handleDownloadExampleConfig}
              >
                <LeftAlignedButton
                  icon={<CloudDownloadOutlined />}
                  type="primary"
                  size="large"
                  style={{ width: "200px" }}
                >
                  Example Config
                </LeftAlignedButton>
              </Popconfirm>
              <CardFontDiv>
                <InfoCircleTwoTone twoToneColor="#ed2432" /> Example Config 파일
                전체를 zip 파일로 다운로드 합니다.
              </CardFontDiv>
            </CardMemberDiv>
          </Card>
        </CardDiv>

        <CardDiv>
          <Card
            title={
              <Space>
                <BorderOuterOutlined />
                SERVICE's
              </Space>
            }
            style={{ width: 760 }}
          >
            {serviceButtons.map((service) => (
              <CardMemberDiv key={service.name}>
                <Popconfirm
                  title={`${service.label} 서비스를 재시작 하시겠습니까?`}
                  okText="Yes"
                  cancelText="No"
                  open={popconfirmOpen[service.name]}
                  onConfirm={() => handleRestartService(service.name)}
                  onCancel={() =>
                    setPopconfirmOpen((prev) => ({
                      ...prev,
                      [service.name]: false,
                    }))
                  }
                  onOpenChange={(open) =>
                    setPopconfirmOpen((prev) => ({
                      ...prev,
                      [service.name]: open,
                    }))
                  }
                >
                  <LeftAlignedButton
                    icon={<HeatMapOutlined />}
                    type="primary"
                    size="large"
                    onClick={() =>
                      setPopconfirmOpen((prev) => ({
                        ...prev,
                        [service.name]: true,
                      }))
                    }
                  >
                    {service.label} 재시작
                  </LeftAlignedButton>
                </Popconfirm>
                <CardFontDiv>
                  <InfoCircleTwoTone twoToneColor="#ed2432" /> {service.label}{" "}
                  서비스를 재시작 합니다.
                </CardFontDiv>
              </CardMemberDiv>
            ))}
          </Card>
        </CardDiv>

        {/* 서비스 재시작 및 업로드/다운로드 결과 모달 */}
        <Modal
          open={isModalVisible}
          footer={
            !isRestarting ? (
              <Button type="primary" onClick={handleModalOk}>
                확인
              </Button>
            ) : null
          }
          centered
          maskClosable={false}
          closable={false}
        >
          <div style={{ textAlign: "center", padding: "20px" }}>
            {isRestarting ? (
              <>
                <Spin spinning={isRestarting} />
                <div style={{ marginTop: "16px" }}>{getModalMessage()}</div>
              </>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                {restartStatus === "success" ? (
                  <CheckCircleTwoTone
                    twoToneColor="#52c41a"
                    style={{ fontSize: "24px" }}
                  />
                ) : (
                  <ExclamationCircleTwoTone
                    twoToneColor="#ff4d4f"
                    style={{ fontSize: "24px" }}
                  />
                )}
                <div style={{ marginTop: "0px" }}>{getModalMessage()}</div>
              </div>
            )}
          </div>
        </Modal>
      </Space>
    </>
  );
}

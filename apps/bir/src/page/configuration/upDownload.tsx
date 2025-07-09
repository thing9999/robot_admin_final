import React, { useState } from "react";
import type { UploadFile, UploadProps } from "antd";
import { Space, Button, Upload, Popconfirm, Card, message } from "antd";
import {
  CloudUploadOutlined,
  CloudDownloadOutlined,
  CloudOutlined,
  InfoCircleTwoTone,
  BorderOuterOutlined,
  HeatMapOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { uploadFiles, zipConfigDownload } from "../../api/api"; // uploadFiles 함수 가져오기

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

const MAX_FILE_CNT = -20;

export default function UpDownload() {
  const [messageApi, contextHolder] = message.useMessage();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [pendingFiles, setPendingFiles] = useState<UploadFile[]>([]);
  const [showConfirm, setShowConfirm] = useState(false); // Popconfirm 표시 상태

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

  const props: UploadProps = {
    onChange: handleChange,
    multiple: true,
    beforeUpload: handleBeforeUpload, // 파일 선택 시 호출
    showUploadList: false, // 파일 목록 표시 비활성화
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
                <Button
                  icon={<CloudUploadOutlined />}
                  type="primary"
                  size="large"
                  style={{ width: "200px" }}
                  disabled={showConfirm} // Popconfirm 표시 중에는 버튼 비활성화
                >
                  Upload Config File
                </Button>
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
                <Button
                  icon={<CloudDownloadOutlined />}
                  type="primary"
                  size="large"
                  style={{ width: "200px" }}
                >
                  Download Config&nbsp;&nbsp;
                </Button>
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
                <Button
                  icon={<CloudDownloadOutlined />}
                  type="primary"
                  size="large"
                  style={{ width: "200px" }}
                >
                  Example Config &nbsp;&nbsp;&nbsp;
                </Button>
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
            <CardMemberDiv>
              <Popconfirm
                title="?? 서비스를 재시작 하시겠습니까?"
                okText="Yes"
                cancelText="No"
              >
                <Button icon={<HeatMapOutlined />} type="primary" size="large">
                  ?? 서비스 재시작
                </Button>
              </Popconfirm>
              <CardFontDiv>
                <InfoCircleTwoTone twoToneColor="#ed2432" /> ?? 서비스를 재시작
                합니다.
              </CardFontDiv>
            </CardMemberDiv>
            {/* 나머지 서비스 버튼들 생략 */}
          </Card>
        </CardDiv>
      </Space>
    </>
  );
}

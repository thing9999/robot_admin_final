import React, { useState, useRef, useEffect } from "react";
import { throttle } from "lodash";
import {
  Typography,
  Divider,
  Space,
  Button,
  Upload,
  List,
  Steps,
  Popconfirm,
  message,
  Progress,
  Modal,
} from "antd";
import {
  InfoCircleTwoTone,
  DownloadOutlined,
  FolderOpenOutlined,
  UploadOutlined,
  SoundOutlined,
  ExclamationCircleOutlined,
  QuestionCircleFilled,
  CodeSandboxOutlined,
} from "@ant-design/icons";
import Resumable from "resumablejs";
import { readFolder, deleteFile } from "../../api/api";
import { bytesToTrans, formatDate } from "../../utils/common";
import styled from "styled-components";

const { Text } = Typography;

const buttonStyle: React.CSSProperties = {
  width: "190px",
  height: "50px",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  margin: "8px 0px 8px 0px",
};

const MButton = styled(Button)`
  width: 60px;
`;
// Steps 컴포넌트의 상태를 동적으로 생성하는 함수
const generateStepsItems = (output: string[]) => {
  return output.map((message: string, index: number) => {
    let title = "Waiting";
    let status: "wait" | "process" | "finish" | "error" = "wait";

    // 메시지에 따라 상태와 제목 설정
    if (
      message.includes("Process exited") ||
      message.includes("completed successfully")
    ) {
      title = "Finished";
      status = "finish";
    } else if (message.includes("Running")) {
      title = "In Progress";
      status = "process";
    } else if (message.includes("error") || message.includes("Error")) {
      title = "Error";
      status = "error";
    } else if (message.includes("wait")) {
      title = "Waiting";
      status = "wait";
    } else {
      title = "In Progress";
      status = "process";
    }

    return {
      title,
      description: message,
      status,
    };
  });
};

const stepsStyles = `
  .ant-steps-item-finish .ant-steps-item-description {
    color: #1677FF !important;
    font-weight: bold !important;
  }
`;

export default function Update() {
  const [messageApi, contextHolder] = message.useMessage();
  const EXTENSION_BIN = "bin";
  const [fileList, setFileList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    [key: string]: number;
  }>({});
  const [isUploading, setIsUploading] = useState(false);
  const resumableRefs = useRef<{ [key: string]: any }>({});

  interface FolderInfo {
    folderPath: string;
    sh: string;
    extension: string;
    title: string;
    alias: string;
  }

  const [folderInfo, setFolderInfo] = useState<FolderInfo>({
    folderPath: "",
    sh: "",
    extension: "",
    title: "",
    alias: "",
  });

  const [isOverwriteModalVisible, setIsOverwriteModalVisible] = useState(false);
  const [pendingFile, setPendingFile] = useState<any>(null);
  const [pendingItem, setPendingItem] = useState<any>(null);
  const [ws, setWs] = useState<any>(null);
  const [output, setOutput] = useState<string[]>([]); // output 타입 명시
  const [error, setError] = useState<string | null>(null); // error 타입 명시
  const stepsContainerRef = useRef<HTMLDivElement>(null); // Steps 컨테이너용 ref 추가

  // output 상태가 변경될 때마다 최신 단계로 스크롤
  useEffect(() => {
    if (stepsContainerRef.current && output.length > 0) {
      // 최신 단계로 스크롤
      stepsContainerRef.current.scrollTo({
        top: stepsContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [output]);

  useEffect(() => {
    const websocket: any = new WebSocket(
      `ws://${import.meta.env.VITE_SOCKET_HOST_ADDR}`
    );
    setWs(websocket);

    websocket.onopen = () => {
      console.log("WebSocket connected!");
    };

    websocket.onmessage = (event: any) => {
      console.log("Received message:", event.data); // 디버깅 로그
      try {
        const data = JSON.parse(event.data);
        if (data.type === "output" || data.type === "error") {
          const cleanedData = data.data
            .replace(/\r\n/g, "\n") // Windows 스타일 줄 바꿈을 Unix 스타일로 변환
            .replace(/\r/g, "\n") // 혹시 남아있는 \r을 \n으로 변환
            .trim(); // 앞뒤 공백 제거
          setOutput((prev) => [...prev, cleanedData]);
        } else if (data.type === "exit") {
          setLoading(false);
          setOutput((prev) => [
            ...prev,
            `Process exited with code ${data.code}`,
          ]);
        }
      } catch (error) {
        console.error("메시지 파싱 오류:", error);
        setError("Invalid message format received");
      }
    };

    websocket.onclose = () => {
      console.log("WebSocket disconnected");
      setLoading(false);
    };

    websocket.onerror = (error: any) => {
      setError("WebSocket error occurred");
      console.error(error);
      setLoading(false);
    };

    return () => {
      websocket.close();
    };
  }, []);

  const handleFirmwareUpdate = (fullPath: string, alias: string) => {
    if (ws && ws?.readyState === WebSocket.OPEN) {
      // 실행 전 output 상태 초기화
      setOutput([]);
      setError(null); // 에러 상태도 초기화 (선택 사항)
      setLoading(true);
      ws.send(
        JSON.stringify({
          action: "startFirmwareUpdate",
          fullPath,
          sh: folderInfo.sh,
          alias,
        })
      );
    } else {
      setError("WebSocket is not connected");
    }
  };

  // 기존 코드에 아래 함수를 추가
  const handleCancelUpload = () => {
    // 모든 Resumable.js 인스턴스의 업로드 중지
    Object.values(resumableRefs.current).forEach((resumable) => {
      if (resumable.isUploading()) {
        resumable.cancel(); // 업로드 취소
      }
    });

    // 상태 초기화
    setIsUploading(false);
    setUploadProgress({});

    // 취소 메시지 표시
    messageApi.info("업로드가 취소 되었습니다.");
  };

  const getFolderFileList = async (
    folderPath: any,
    sh: string,
    extension: string,
    alias: string
  ) => {
    try {
      setLoading(true);
      const response = await readFolder(folderPath, sh, extension);
      if (response.success) {
        const updatedFileList = response.fileList.map((file: any) => ({
          ...file,
          alias, // alias 추가
        }));
        setFileList(updatedFileList);
        setOutput([]); // 폴더 보기 클릭 시 output 초기화
        setError(null); // 에러 상태 초기화 (선택 사항)
      } else {
        console.error("Failed to fetch logs:", response.message);
        alert(response.message);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteUpdateFile = async (filePath: string) => {
    try {
      setLoading(true);
      const response = await deleteFile(filePath);
      if (response.success) {
        console.log(response.message);
        messageApi.success(response.message);
        const fileName = filePath.split("/").pop();
        if (fileName && resumableRefs.current[fileName]) {
          delete resumableRefs.current[fileName];
        }
        await getFolderFileList(
          folderInfo.folderPath,
          folderInfo.sh,
          folderInfo.extension,
          folderInfo.alias
        );
      } else {
        console.error("Failed to fetch logs:", response.message);
        messageApi.error(response.message);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      messageApi.error("파일 삭제 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const initializeResumable = (item: any) => {
    const resumable = new Resumable({
      target:
        "http://" + import.meta.env.VITE_SERVER_HOST_ADDR + "/chunkUpload",
      chunkSize: 10 * 1024 * 1024,
      simultaneousUploads: 3,
      testChunks: true,
      method: "multipart",
      headers: {},
      query: {
        folderPath: item.path,
        extension: item.extension,
      },
      //@ts-ignore
      generateUniqueIdentifier: (file: any) => {
        return `${file.name}-${Date.now()}`;
      },
    });

    const throttledProgress = throttle((file: any) => {
      const progress = Math.floor(file.progress() * 100);
      setUploadProgress((prev) => ({
        ...prev,
        [item.name]: progress,
      }));
    }, 100); // throttle 지연 시간을 100ms로 줄여 더 빠르게 반영

    resumable.on("fileProgress", (file: any) => {
      console.log(
        `File: ${file.fileName}, Progress: ${file.progress() * 100}%`
      );
      throttledProgress(file);
    });

    resumable.on("fileSuccess", (file: any, message: string) => {
      messageApi.success(`${file.fileName} 업로드 완료!`);
      setUploadProgress((prev) => {
        const newProgress = { ...prev, [item.name]: 100 };
        // 업로드 완료 후 즉시 해당 항목 제거
        setTimeout(() => {
          setUploadProgress((current) => {
            const updated = { ...current };
            delete updated[item.name];
            return updated;
          });
        }, 1000); // 1초 후 초기화
        return newProgress;
      });
      setIsUploading(false);
      getFolderFileList(item.path, item.sh, item.extension, item.alias);
    });

    resumable.on("fileError", (file: any, error: string) => {
      let errorMessage = "파일 업로드 중 오류가 발생했습니다.";
      try {
        const parsedError = JSON.parse(error);
        errorMessage = parsedError.message || errorMessage;
      } catch {
        // JSON 파싱 실패 시 기본 메시지 사용
      }
      console.error(`Upload error for ${item.name}:`, errorMessage);
      messageApi.error(`${file.fileName} 업로드 실패: ${errorMessage}`);
      setIsUploading(false);
      // 에러 발생 시 즉시 해당 항목 제거
      setUploadProgress((prev) => {
        const updated = { ...prev };
        delete updated[item.name];
        return updated;
      });
    });

    resumable.on("fileAdded", () => {
      console.log(`File added for ${item.name}`);
      // 업로드 시작 시 진행률을 명시적으로 0으로 설정
      setUploadProgress((prev) => ({
        ...prev,
        [item.name]: 0,
      }));
      setIsUploading(true);
      resumable.upload();
    });

    return resumable;
  };

  const handleUpload = (item: any) => {
    resumableRefs.current[item.name] = initializeResumable(item);
  };

  const handleOverwriteConfirm = () => {
    if (pendingFile && pendingItem) {
      if (!resumableRefs.current[pendingItem.name]) {
        handleUpload(pendingItem);
      }
      const resumable = resumableRefs.current[pendingItem.name];
      resumable.addFile(pendingFile);
    }
    setIsOverwriteModalVisible(false);
    setPendingFile(null);
    setPendingItem(null);
  };

  const handleOverwriteCancel = () => {
    setIsOverwriteModalVisible(false);
    setPendingFile(null);
    setPendingItem(null);
  };

  const checkFileExists = async (
    fileName: string,
    folderPath: string,
    sh: string,
    extension: string,
    alias: string
  ) => {
    await getFolderFileList(folderPath, sh, extension, alias);
    return fileList.some((file) => file.name === fileName);
  };

  const progressOverlayStyle: React.CSSProperties = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "50%",
    maxWidth: "600px",
    zIndex: 1000,
    background: "rgba(255, 255, 255, 0.9)",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
    pointerEvents: isUploading ? "auto" : "none",
    opacity: isUploading ? 1 : 0,
    transition: "opacity 0.3s",
  };

  const disableOverlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 999,
    background: "rgba(0, 0, 0, 0.3)",
    pointerEvents: isUploading ? "auto" : "none",
    opacity: isUploading ? 1 : 0,
    transition: "opacity 0.3s",
  };

  const overallProgress = Object.values(uploadProgress).length
    ? Math.floor(
        Object.values(uploadProgress).reduce((sum, val) => sum + val, 0) /
          Object.values(uploadProgress).length
      )
    : 0;

  return (
    <>
      {contextHolder}
      <style>{stepsStyles}</style> {/* CSS 스타일 적용 */}
      <Modal
        title={
          <span>
            <QuestionCircleFilled
              style={{ color: "#ff0000", marginRight: "8px" }}
            />
            파일 덮어쓰기 확인
          </span>
        }
        visible={isOverwriteModalVisible}
        onOk={handleOverwriteConfirm}
        onCancel={handleOverwriteCancel}
        okText="덮어쓰기"
        cancelText="취소"
        centered
      >
        <p>이미 존재하는 파일명 입니다. 덮어 쓰시겠습니까?</p>
        {pendingFile && <p>파일명: {pendingFile.name}</p>}
      </Modal>
      <div style={disableOverlayStyle} />
      <div style={progressOverlayStyle}>
        {isUploading && (
          <Space direction="vertical" style={{ width: "100%" }}>
            <Typography.Title
              level={4}
              style={{ margin: 0, textAlign: "center" }}
            >
              업로드 중 ...
            </Typography.Title>
            <Progress
              percent={overallProgress}
              status={overallProgress === 100 ? "success" : "active"}
              style={{ padding: "10px" }}
            />
            <div style={{ display: "flex", justifyContent: "center" }}>
              <Button type="primary" size="small" onClick={handleCancelUpload}>
                업로드취소
              </Button>
            </div>
          </Space>
        )}
      </div>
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
            height: "100%",
            minWidth: "1500px",
            overflowX: "auto",
          }}
        >
          <div
            style={{
              padding: "8px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Space size={50} direction="horizontal" style={{ flexShrink: 0 }}>
              <Space
                direction="vertical"
                style={{ flexShrink: 0, minWidth: "250px" }}
              >
                {[
                  {
                    name: "Micom Manager",
                    path: import.meta.env.VITE_UPDATE_MICOM_MANAGER_PATH,
                    sh: "update_micom_container.sh",
                    alias: "",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Device Engine",
                    path: import.meta.env.VITE_UPDATE_DEVICE_ENGINE_PATH,
                    sh: "update_device_container.sh",
                    alias: "",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Navigation Engine",
                    path: import.meta.env.VITE_UPDATE_NAVIGATION_ENGINE_PATH,
                    sh: "update_navi_container.sh",
                    alias: "",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Middleware",
                    path: import.meta.env.VITE_UPDATE_MIDDLEWARE_PATH,
                    sh: "update_firmware.sh",
                    alias: "",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "GUI App",
                    path: import.meta.env.VITE_UPDATE_GUI_APP_PATH,
                    sh: "update_guiapp_container.sh",
                    alias: "",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Non-safety MCU",
                    path: import.meta.env.VITE_UPDATE_NON_SAFETY_MCU_PATH,
                    sh: "update_firmware.sh",
                    alias: "mcu",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Safety MCU",
                    path: import.meta.env.VITE_UPDATE_SAFETY_MCU_PATH,
                    sh: "update_firmware.sh",
                    alias: "safety",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Wheel Motor",
                    path: import.meta.env.VITE_UPDATE_WHEEL_MOTOR_PATH,
                    sh: "update_firmware.sh",
                    alias: "motor1",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "C/V Motor",
                    path: import.meta.env.VITE_UPDATE_CV_MOTOR_PATH,
                    sh: "update_firmware.sh",
                    alias: "",
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "I/O Board",
                    path: import.meta.env.VITE_UPDATE_IO_BOARD_PATH,
                    sh: "update_firmware.sh",
                    alias: "sensor_hub1",
                    extension: EXTENSION_BIN,
                  },
                ].map((item) => (
                  <Space
                    direction="vertical"
                    key={item.name}
                    style={{ rowGap: 0, width: "100%", minWidth: "250px" }}
                  >
                    <div>
                      <Text
                        code
                        style={{
                          fontSize: 20,
                          width: "100%",
                          whiteSpace: "nowrap", // 텍스트 줄바꿈 방지
                        }}
                      >
                        <CodeSandboxOutlined /> {item.name}
                      </Text>
                    </div>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Upload
                        customRequest={({ file }) => {
                          handleUpload(item);
                          const resumable = resumableRefs.current[item.name];
                          resumable.addFile(file);
                        }}
                        showUploadList={false}
                        disabled={isUploading}
                        beforeUpload={async (file) => {
                          const isBin = file.name
                            .toLowerCase()
                            .endsWith(`.${EXTENSION_BIN}`);
                          if (!isBin) {
                            messageApi.error(
                              `확장자가 ${EXTENSION_BIN} 파일만 업로드 가능합니다`
                            );
                            return false;
                          }
                          handleUpload(item);
                          const fileExists = await checkFileExists(
                            file.name,
                            item.path,
                            item.sh,
                            item.extension,
                            item.alias
                          );
                          if (fileExists) {
                            setPendingFile(file);
                            setPendingItem(item);
                            setIsOverwriteModalVisible(true);
                            return false;
                          }
                          return true;
                        }}
                      >
                        <MButton
                          color="primary"
                          variant="text"
                          onClick={() => {
                            getFolderFileList(
                              item.path,
                              item.sh,
                              item.extension,
                              item.alias
                            );
                            setFolderInfo({
                              folderPath: item.path,
                              sh: item.sh,
                              extension: item.extension,
                              title: item.name,
                              alias: item.alias,
                            });
                          }}
                          disabled={isUploading}
                        >
                          업로드
                        </MButton>
                      </Upload>
                      <span style={{ marginRight: "6px" }}>|</span>
                      <MButton
                        color="primary"
                        variant="text"
                        onClick={() => {
                          getFolderFileList(
                            item.path,
                            item.sh,
                            item.extension,
                            item.alias
                          );
                          setFolderInfo({
                            folderPath: item.path,
                            sh: item.sh,
                            extension: item.extension,
                            title: item.name,
                            alias: item.alias,
                          });
                        }}
                        disabled={isUploading}
                      >
                        폴더보기
                      </MButton>
                    </div>
                  </Space>
                ))}
              </Space>

              <div
                style={{
                  width: "550px",
                  height: "500px",
                  backgroundColor: "#E4E9EC",
                  border: "2px solid #D7D7D7",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "flex-start",
                  overflowY: "auto", // 스크롤바 강제 표시
                  scrollbarWidth: "thin",
                  scrollbarColor: "#888 #f1f1f1",
                  paddingLeft: "16px",
                  flexShrink: 0, // 축소 방지
                  minWidth: "550px", // 최소 너비 유지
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
                      width: "510px",
                    }}
                  >
                    <FolderOpenOutlined />
                    <span style={{ paddingLeft: "6px" }}>
                      {folderInfo.title || "폴더를 선택해 주세요"}
                    </span>
                  </div>
                  <List
                    style={{ width: "100%", paddingLeft: "10px" }}
                    dataSource={fileList}
                    locale={{
                      emptyText: (
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            height: "100%",
                            width: "100%",
                            color: "#888",
                            fontSize: "16px",
                            textAlign: "center",
                          }}
                        >
                          {/* NO DATA */}
                        </div>
                      ),
                    }}
                    renderItem={(item) => (
                      <List.Item
                        actions={[
                          <Popconfirm
                            title="파일삭제 경고"
                            description="파일을 삭제하시겠습니까?"
                            okText="Yes"
                            cancelText="No"
                            onConfirm={() => {
                              deleteUpdateFile(item.fullPath);
                            }}
                            disabled={isUploading}
                          >
                            <Button
                              type="primary"
                              size="small"
                              disabled={isUploading}
                            >
                              삭제
                            </Button>
                          </Popconfirm>,
                          <Popconfirm
                            title={`실행(${item.sh}) 하시겠습니까?`}
                            okText="Yes"
                            cancelText="No"
                            onConfirm={() =>
                              handleFirmwareUpdate(
                                item.fullPath,
                                item.alias || ""
                              )
                            }
                            disabled={isUploading}
                          >
                            <Button
                              type="primary"
                              size="small"
                              disabled={isUploading}
                            >
                              실행
                            </Button>
                          </Popconfirm>,
                        ]}
                      >
                        <List.Item.Meta
                          title={item.name}
                          description={`생성일 : ${formatDate(
                            item.created
                          )}, 용량 : ${bytesToTrans(item.size)}`}
                        />
                      </List.Item>
                    )}
                  />
                </Space>
              </div>

              <div
                ref={stepsContainerRef} // Steps 컨테이너에 ref 추가
                style={{
                  border: "2px solid #D7D7D7",
                  borderRadius: "10px",
                  padding: "20px",
                  width: "750px",
                  height: "720px",
                  overflowY: "auto", // 스크롤바 강제 표시
                  scrollbarWidth: "thin",
                  scrollbarColor: "#888 #f1f1f1",
                  flexShrink: 0, // 축소 방지
                  minWidth: "750px", // 최소 너비 유지
                }}
              >
                <div
                  style={{
                    paddingTop: "10px",
                    paddingBottom: "10px",
                    paddingLeft: "10px",
                    marginBottom: "20px",
                    fontWeight: "bold",
                    background: "#E4E9EC",
                  }}
                >
                  <SoundOutlined /> Update 상태
                </div>
                <Steps
                  direction="vertical"
                  size="small"
                  current={output.length > 0 ? output.length - 1 : 0} // 현재 진행 중인 단계 설정
                  items={output.length > 0 ? generateStepsItems(output) : []}
                />
              </div>
            </Space>
          </div>
        </div>
      </Space>
    </>
  );
}

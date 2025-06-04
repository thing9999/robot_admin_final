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
} from "antd";
import {
  InfoCircleTwoTone,
  DownloadOutlined,
  FolderOpenOutlined,
  UploadOutlined,
  SoundOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import Resumable from "resumablejs";
import { readFolder, deleteFile } from "../../api/api";
import { bytesToTrans, formatDate } from "../../utils/common";

const buttonStyle: React.CSSProperties = {
  width: "190px",
  height: "50px",
  display: "flex",
  justifyContent: "flex-start",
  alignItems: "center",
  margin: "8px 0px 8px 0px",
};

export default function Update() {
  const [messageApi, contextHolder] = message.useMessage();
  const EXTENSION_BIN = "bin";
  const [fileList, setFileList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    [key: string]: number;
  }>({});
  const [isUploading, setIsUploading] = useState(false); // 업로드 상태 추가
  const resumableRefs = useRef<{ [key: string]: any }>({});
  const [folderInfo, setFolderInfo] = useState({
    folderPath: "",
    extension: "",
    title: "",
  });

  useEffect(() => {
    console.log("uploadProgress:", uploadProgress); // 디버깅 로그
  }, [uploadProgress]);

  const getFolderFileList = async (folderPath: any, extension: string) => {
    console.log("folderPath:", folderPath);
    console.log("extension:", extension);
    try {
      setLoading(true);
      const response = await readFolder(folderPath, extension);
      if (response.success) {
        console.log("response.fileList:", response.fileList);
        setFileList(response.fileList);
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
        await getFolderFileList(folderInfo.folderPath, folderInfo.extension);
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
      chunkSize: 10 * 1024 * 1024, // 10MB
      simultaneousUploads: 3,
      testChunks: true,
      method: "multipart",
      headers: {},
      query: {
        folderPath: item.path,
        extension: item.extension,
      },
    });

    const throttledProgress = throttle((file: any) => {
      const progress = Math.floor(file.progress() * 100);
      setUploadProgress((prev) => ({
        ...prev,
        [item.name]: progress,
      }));
    }, 500);

    resumable.on("fileProgress", (file: any) => {
      console.log(
        `File: ${file.fileName}, Progress: ${file.progress() * 100}%`
      );
      throttledProgress(file);
    });

    resumable.on("fileSuccess", (file: any, message: string) => {
      messageApi.success(`${file.fileName} 업로드 완료!`);
      setUploadProgress((prev) => ({
        ...prev,
        [item.name]: 100,
      }));
      setIsUploading(false); // 업로드 완료 시 상태 변경
      getFolderFileList(item.path, item.extension);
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
      setIsUploading(false); // 에러 발생 시 상태 변경
    });

    resumable.on("fileAdded", () => {
      console.log(`File added for ${item.name}`);
      setIsUploading(true); // 업로드 시작 시 상태 변경
      resumable.upload();
    });

    return resumable;
  };

  const handleUpload = (item: any) => {
    if (!resumableRefs.current[item.name]) {
      resumableRefs.current[item.name] = initializeResumable(item);
    }
  };

  // 플로팅 프로그레스 바 스타일
  const progressOverlayStyle: React.CSSProperties = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)", // 화면 중앙 정렬
    width: "50%", // 화면 너비의 50%로 설정
    maxWidth: "600px", // 최대 너비 제한
    zIndex: 1000,
    background: "rgba(255, 255, 255, 0.9)", // 반투명 흰색 배경
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)", // 그림자 효과
    pointerEvents: isUploading ? "auto" : "none", // 업로드 중일 때만 클릭 방지
    opacity: isUploading ? 1 : 0,
    transition: "opacity 0.3s",
  };

  // 하단 요소 클릭 방지용 오버레이 스타일
  const disableOverlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 999, // 프로그레스 바 아래에 위치
    background: "rgba(0, 0, 0, 0.3)", // 반투명 검은색 배경
    pointerEvents: isUploading ? "auto" : "none",
    opacity: isUploading ? 1 : 0,
    transition: "opacity 0.3s",
  };

  // 전체 진행률 계산
  const overallProgress = Object.values(uploadProgress).length
    ? Math.floor(
        Object.values(uploadProgress).reduce((sum, val) => sum + val, 0) /
          Object.values(uploadProgress).length
      )
    : 0;

  return (
    <>
      {contextHolder}
      {/* 하단 요소 클릭 방지용 오버레이 */}
      <div style={disableOverlayStyle} />
      {/* 화면 중앙 플로팅 프로그레스 바 */}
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
              status="active"
              style={{ padding: "10px" }}
            />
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
        <div style={{ display: "flex", width: "100%", height: "100%" }}>
          <div
            style={{
              padding: "8px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Space size={50} direction="horizontal">
              <Space direction="vertical">
                {[
                  {
                    name: "Micom Manager",
                    path: import.meta.env.VITE_UPDATE_MICOM_MANAGER_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Device Engine",
                    path: import.meta.env.VITE_UPDATE_DEVICE_ENGINE_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Navigation Engine",
                    path: import.meta.env.VITE_UPDATE_NAVIGATION_ENGINE_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Middleware",
                    path: import.meta.env.VITE_UPDATE_MIDDLEWARE_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "GUI App",
                    path: import.meta.env.VITE_UPDATE_GUI_APP_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Non-safety MCU",
                    path: import.meta.env.VITE_UPDATE_NON_SAFETY_MCU_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Safety MCU",
                    path: import.meta.env.VITE_UPDATE_SAFETY_MCU_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "Wheel Motor",
                    path: import.meta.env.VITE_UPDATE_WHEEL_MOTOR_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "C/V Motor",
                    path: import.meta.env.VITE_UPDATE_CV_MOTOR_PATH,
                    extension: EXTENSION_BIN,
                  },
                  {
                    name: "I/O Board",
                    path: import.meta.env.VITE_UPDATE_IO_BOARD_PATH,
                    extension: EXTENSION_BIN,
                  },
                ].map((item) => (
                  <Space direction="horizontal" key={item.name}>
                    <Upload
                      customRequest={({ file }) => {
                        handleUpload(item);
                        const resumable = resumableRefs.current[item.name];
                        resumable.addFile(file);
                      }}
                      showUploadList={false}
                      disabled={isUploading} // 업로드 중 비활성화
                      beforeUpload={(file) => {
                        const isBin = file.name
                          .toLowerCase()
                          .endsWith(`.${EXTENSION_BIN}`);
                        if (!isBin) {
                          messageApi.error(
                            `확장자가 ${EXTENSION_BIN} 파일만 업로드 가능합니다`
                          );
                          return false; // 업로드 중지
                        }
                        return true; // 업로드 진행
                      }}
                    >
                      <Button
                        type="primary"
                        icon={<UploadOutlined />}
                        size="large"
                        style={buttonStyle}
                        onClick={() => {
                          getFolderFileList(item.path, item.extension);
                          setFolderInfo({
                            folderPath: item.path,
                            extension: item.extension,
                            title: item.name,
                          });
                        }}
                        disabled={isUploading} // 업로드 중 비활성화
                      >
                        {item.name}
                      </Button>
                    </Upload>
                    {/* {uploadProgress[item.name] !== undefined && (
                      <Progress
                        percent={uploadProgress[item.name]}
                        size="small"
                      />
                    )} */}
                    <Button
                      type="text"
                      danger
                      onClick={() => {
                        getFolderFileList(item.path, item.extension);
                        setFolderInfo({
                          folderPath: item.path,
                          extension: item.extension,
                          title: item.name,
                        });
                      }}
                      disabled={isUploading} // 업로드 중 비활성화
                    >
                      폴더 보기
                    </Button>
                  </Space>
                ))}
              </Space>

              <div
                style={{
                  width: "550px",
                  height: "500px",
                  backgroundColor: "#E4E9EC",
                  border: "1px solid #000",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "flex-start",
                  overflow: "auto",
                  paddingLeft: "16px",
                }}
              >
                <Space direction="vertical">
                  {folderInfo.title && (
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
                        {folderInfo.title}
                      </span>
                    </div>
                  )}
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
                            disabled={isUploading} // 업로드 중 비활성화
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
                            title="실행 하시겠습니까?"
                            okText="Yes"
                            cancelText="No"
                            onConfirm={() => {
                              console.log("실행 합니다");
                            }}
                            disabled={isUploading} // 업로드 중 비활성화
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
                style={{
                  border: "1px solid #000",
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
                    { title: "Waiting", description: "This is description" },
                  ]}
                />
              </div>
            </Space>
          </div>
        </div>
      </Space>
    </>
  );
}

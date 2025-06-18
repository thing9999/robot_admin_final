import React, { useEffect, useLayoutEffect, useState } from "react";

import {
  Space,
  message,
  Form,
  Input,
  Button,
  Tooltip,
  Card,
  Popconfirm,
  Spin,
} from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  UpOutlined,
  DownOutlined,
  InfoCircleTwoTone,
  CloseOutlined,
  CheckOutlined,
  CloudDownloadOutlined,
} from "@ant-design/icons";

import { readConfig, writeConfig, fileDownload } from "../../api/api";

import { MdHelp } from "react-icons/md";

import { convertToObject } from "../../utils/common";

export default function Navigation() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form_navigation] = Form.useForm();

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(true);

  const YAML_NAME = "navigation.yaml";

  // 폼 제출 시 데이터 처리
  const onFinish = (items: any) => {
    saveConfig(items);
  };

  // yaml 다운로드
  const downloadConfig = async () => {
    try {
      const response = await fileDownload(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    }
  };

  // yaml 저장
  const saveConfig = async (items: any) => {
    try {
      const data = {
        navigation: { ros__parameters: convertToObject(items.navigation) },
        perception: { ros__parameters: convertToObject(items.perception) },
      };

      const response = await writeConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME,
        data
      );

      if (response.success) {
        messageApi.success(response.message);
      } else {
        messageApi.warning(response.message);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    }
  };

  // 행 이동 함수
  const moveItem = (
    fromIndex: number,
    toIndex: number,
    fields: any,
    move: any
  ) => {
    if (toIndex >= 0 && toIndex < fields.length) {
      move(fromIndex, toIndex);
    }
  };

  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
  const [collapsedModule, setCollapsedModule] = useState<{
    [key: string]: boolean;
  }>({});

  const onFormChange = () => {
    console.log("navigation.onFormChange 실행");
  };

  // 토글 함수
  const toggleModuleCollapse = (fieldName: string) => {
    setCollapsedModule((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const readConfigLn = async () => {
    setIsLoading(true);
    try {
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );
      if (response.success) {
        const data = response.data;

        // navigation.ros__parameters를 navigation에 맵핑
        const navigationParams = data?.navigation?.ros__parameters
          ? Object.entries(data.navigation.ros__parameters).map(
              ([key, value]) => ({
                key,
                value: Array.isArray(value)
                  ? JSON.stringify(value)
                  : String(value), // 배열은 JSON 문자열로 변환
              })
            )
          : [];

        // perception.ros__parameters를 perception에 맵핑
        const perceptionParams = data?.perception?.ros__parameters
          ? Object.entries(data.perception.ros__parameters).map(
              ([key, value]) => ({
                key,
                value: Array.isArray(value)
                  ? JSON.stringify(value)
                  : String(value),
              })
            )
          : [];
        // 폼 필드 설정
        form_navigation.setFieldsValue({
          navigation: navigationParams,
          perception: perceptionParams,
        });
      } else {
        messageApi.warning("navigation.yaml 파일이 비어 있습니다");
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      messageApi.error(String(error));
    } finally {
      setIsLoading(false);
    }
  };

  useLayoutEffect(() => {
    readConfigLn();
  }, []);

  return (
    <>
      {contextHolder}
      {isLoading ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            // backgroundColor: "rgba(255, 255, 255, 0.7)", // 반투명 배경
            zIndex: 10, // 리스트 위에 표시
          }}
        >
          <Spin />
        </div>
      ) : (
        <Form
          form={form_navigation}
          name="navigation_form_complex"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Space direction="vertical" size="middle" style={{ display: "flex" }}>
            <Space
              direction="horizontal"
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
                <InfoCircleTwoTone twoToneColor="#ed2432" /> Navigation과
                Perception 관련 Parameter를 설정합니다
              </div>
              <div>
                <Popconfirm
                  title="적용 하시겠습니까?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => form_navigation.submit()} // Popconfirm 확인 시 폼 제출
                >
                  <Button
                    icon={<CheckOutlined />}
                    type="primary"
                    size="middle"
                    style={{
                      width: "110px",
                      marginRight: "10px",
                    }}
                  >
                    APPLY
                  </Button>
                </Popconfirm>
                <Popconfirm
                  title="다운로드 하시겠습니까?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => downloadConfig()}
                >
                  <Button
                    icon={<CloudDownloadOutlined />}
                    type="primary"
                    size="middle"
                    style={{ width: "110px" }}
                  >
                    Download
                  </Button>
                </Popconfirm>
              </div>
            </Space>

            {/* navigation 폼 그룹 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
              }}
            >
              <span style={{ color: "#FFF" }}>ROS Parmameters </span>
              <Tooltip title="ROS Parmameters 설명">
                <MdHelp
                  style={{
                    fontSize: "20px",
                    color: "#FFF",
                    verticalAlign: "middle",
                    paddingBottom: "2px",
                  }}
                />
              </Tooltip>
            </div>
            {/* navigation 폼 그룹 제목 종료 */}
            {/* Navigation 폼 리스트 시작 */}
            <div>
              {/* Navigation 폼 리스트 navigation 시작 */}
              <Form.List name="navigation">
                {(fields, { add, remove, move }) => (
                  <div
                    style={{
                      display: "flex",
                      rowGap: 16,
                      flexDirection: "column",
                      paddingBottom: "10px",
                    }}
                  >
                    <Card
                      style={{ width: "100%" }}
                      size="small"
                      title={
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          Navigation
                          {collapsedModule["navigation"] ? (
                            <DownOutlined
                              onClick={() => toggleModuleCollapse("navigation")}
                            />
                          ) : (
                            <UpOutlined
                              onClick={() => toggleModuleCollapse("navigation")}
                            />
                          )}
                        </span>
                      }
                      key="1"
                      // extra={
                      //   <Popconfirm
                      //     title="삭제 하시겠습니까?"
                      //     okText="네"
                      //     cancelText="아니요"
                      //     onConfirm={() => remove(field.name)}
                      //   >
                      //     <CloseOutlined />
                      //   </Popconfirm>
                      // }
                    >
                      {!collapsedModule["navigation"] && (
                        <>
                          {fields.map(({ key, name, ...restField }, index) => (
                            <Space
                              key={key}
                              style={{
                                display: "flex",
                              }}
                              align="baseline"
                            >
                              <Form.Item
                                {...restField}
                                name={[name, "key"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Key를 입력하세요",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder="Key"
                                  style={{ width: "30vh" }}
                                />
                              </Form.Item>
                              <Form.Item
                                {...restField}
                                name={[name, "value"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Value를 입력하세요",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder="Value"
                                  style={{ width: "44vh" }}
                                />
                              </Form.Item>
                              <Space>
                                <UpOutlined
                                  onClick={() =>
                                    moveItem(index, index - 1, fields, move)
                                  }
                                  style={{
                                    color: index === 0 ? "#d9d9d9" : "blue",
                                    cursor:
                                      index === 0 ? "not-allowed" : "pointer",
                                  }}
                                />
                                <DownOutlined
                                  onClick={() =>
                                    moveItem(index, index + 1, fields, move)
                                  }
                                  style={{
                                    color:
                                      index === fields.length - 1
                                        ? "#d9d9d9"
                                        : "blue",
                                    cursor:
                                      index === fields.length - 1
                                        ? "not-allowed"
                                        : "pointer",
                                  }}
                                />
                                <MinusCircleOutlined
                                  onClick={() => remove(name)}
                                  style={{ color: "red" }}
                                />
                              </Space>
                            </Space>
                          ))}
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add()}
                              block
                              icon={<PlusOutlined />}
                            >
                              파라미터 추가
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Card>
                  </div>
                )}
              </Form.List>
              {/* Navigation 폼 리스트 navigation 종료 */}
              {/* Navigation 폼 리스트 perception 시작 */}
              <Form.List name="perception">
                {(fields, { add, remove, move }) => (
                  <div
                    style={{
                      display: "flex",
                      rowGap: 16,
                      flexDirection: "column",
                      paddingBottom: "10px",
                    }}
                  >
                    <Card
                      style={{ width: "100%" }}
                      size="small"
                      title={
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          Perception
                          {collapsedModule["perception"] ? (
                            <DownOutlined
                              onClick={() => toggleModuleCollapse("perception")}
                            />
                          ) : (
                            <UpOutlined
                              onClick={() => toggleModuleCollapse("perception")}
                            />
                          )}
                        </span>
                      }
                      key="1"
                      // extra={
                      //   <Popconfirm
                      //     title="삭제 하시겠습니까?"
                      //     okText="네"
                      //     cancelText="아니요"
                      //     onConfirm={() => remove(field.name)}
                      //   >
                      //     <CloseOutlined />
                      //   </Popconfirm>
                      // }
                    >
                      {!collapsedModule["perception"] && (
                        <>
                          {fields.map(({ key, name, ...restField }, index) => (
                            <Space
                              key={key}
                              style={{ display: "flex", marginBottom: 8 }}
                              align="baseline"
                            >
                              <Form.Item
                                {...restField}
                                name={[name, "key"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Key를 입력하세요",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder="Key"
                                  style={{ width: "30vh" }}
                                />
                              </Form.Item>
                              <Form.Item
                                {...restField}
                                name={[name, "value"]}
                                rules={[
                                  {
                                    required: true,
                                    message: "Value를 입력하세요",
                                  },
                                ]}
                              >
                                <Input
                                  placeholder="Value"
                                  style={{ width: "44vh" }}
                                />
                              </Form.Item>
                              <Space>
                                <UpOutlined
                                  onClick={() =>
                                    moveItem(index, index - 1, fields, move)
                                  }
                                  style={{
                                    color: index === 0 ? "#d9d9d9" : "blue",
                                    cursor:
                                      index === 0 ? "not-allowed" : "pointer",
                                  }}
                                />
                                <DownOutlined
                                  onClick={() =>
                                    moveItem(index, index + 1, fields, move)
                                  }
                                  style={{
                                    color:
                                      index === fields.length - 1
                                        ? "#d9d9d9"
                                        : "blue",
                                    cursor:
                                      index === fields.length - 1
                                        ? "not-allowed"
                                        : "pointer",
                                  }}
                                />
                                <MinusCircleOutlined
                                  onClick={() => remove(name)}
                                  style={{ color: "red" }}
                                />
                              </Space>
                            </Space>
                          ))}
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add()}
                              block
                              icon={<PlusOutlined />}
                            >
                              파라미터 추가
                            </Button>
                          </Form.Item>
                        </>
                      )}
                    </Card>
                  </div>
                )}
              </Form.List>
              {/* Navigation 폼 리스트 perception 종료 */}
            </div>
            {/* Navigation 폼 리스트 종료 */}
          </Space>
        </Form>
      )}
    </>
  );
}

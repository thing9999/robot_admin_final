import React, { useEffect, useState } from "react";

import {
  Space,
  message,
  Form,
  Input,
  Button,
  Tooltip,
  Card,
  Popconfirm,
} from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  UpOutlined,
  DownOutlined,
  InfoCircleTwoTone,
  CloseOutlined,
} from "@ant-design/icons";

import { MdHelp } from "react-icons/md";

export default function Navigation() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  // 폼 제출 시 데이터 처리
  const onFinish = (values: any) => {
    console.log("Submitted Key-Value Pairs:", values.keyValuePairs);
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

  useEffect(() => {
    // 최초 데이터를 store에 전달
    onFormChange();
  });

  // 토글 함수
  const toggleModuleCollapse = (fieldName: string) => {
    setCollapsedModule((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  // 초기값 세팅 (임시)
  const navigationItems = {};

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> Navigation과 Perception
          관련 Parameter를 설정합니다
        </div>
        <Form
          form={form}
          name="navigation_form_complex"
          onFinish={onFinish}
          autoComplete="off"
        >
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
            {/* Navigation 폼 리스트 group1 시작 */}
            <Form.List name="group1">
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
                        {collapsedModule["group1"] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse("group1")}
                          />
                        ) : (
                          <UpOutlined
                            onClick={() => toggleModuleCollapse("group1")}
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
                    {!collapsedModule["group1"] && (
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
                                { required: true, message: "Key를 입력하세요" },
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
            {/* Navigation 폼 리스트 group1 종료 */}
            {/* Navigation 폼 리스트 group2 시작 */}
            <Form.List name="group2">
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
                        {collapsedModule["group2"] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse("group2")}
                          />
                        ) : (
                          <UpOutlined
                            onClick={() => toggleModuleCollapse("group2")}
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
                    {!collapsedModule["group2"] && (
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
                                { required: true, message: "Key를 입력하세요" },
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
            {/* Navigation 폼 리스트 group2 종료 */}
          </div>
          {/* Navigation 폼 리스트 종료 */}
        </Form>
      </Space>
    </>
  );
}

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
  Select,
} from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  UpOutlined,
  DownOutlined,
  InfoCircleTwoTone,
  CloseOutlined,
} from "@ant-design/icons";
import styled from "styled-components";

import { MdHelp } from "react-icons/md";

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 20 },
};

const onFinish = (values: any) => {
  console.log(values);
};

const HorizonDiv = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  justify-content: space-between;
`;

let index = 0;

export default function Localization() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  // 폼 제출 시 데이터 처리
  const onFinish = (values: any) => {
    console.log("Submitted Key-Value Pairs:", values.keyValuePairs);
  };

  const HorizonDiv = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    justify-content: space-between;
  `;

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

  const typeItems = ["ASLAM", "Ez-SLAM"];

  // 토글 함수
  const toggleModuleCollapse = (fieldName: string) => {
    setCollapsedModule((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  // 초기값 세팅 (임시)
  const localizationItems = {};

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> Localization 기능 관련
          Parameter를 설정합니다
        </div>
        <Form
          {...layout}
          form={form}
          name="localization_form_complex"
          onFinish={onFinish}
          autoComplete="off"
        >
          {/* Localization Info 폼 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
            }}
          >
            <span style={{ color: "#FFF" }}>SLAM Global Setting </span>
            <Tooltip title="SLAM Global Setting">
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
          {/*Localization 폼 제목 종료 */}
          {/* Localization Info 폼 시작 */}
          <div>
            <div
              style={{
                display: "flex",
                rowGap: 16,
                flexDirection: "column",
              }}
            >
              <Card style={{ width: "100%" }} size="small">
                <Form.Item label="Type" name="type">
                  <HorizonDiv>
                    <Select
                      style={{ width: 300 }}
                      placeholder="SLAM Type"
                      options={typeItems.map((item) => ({
                        label: item,
                        value: item,
                      }))}
                      defaultValue={`ASLAM`}
                    />
                    <Tooltip title="SLAM package selection">
                      <MdHelp
                        style={{
                          fontSize: "20px",
                          color: "#000",
                          verticalAlign: "middle",
                          paddingBottom: "2px",
                        }}
                      />
                    </Tooltip>
                    <Button size="small" style={{ marginLeft: "auto" }}>
                      초기화
                    </Button>
                  </HorizonDiv>
                </Form.Item>
              </Card>
            </div>
          </div>
          {/* Localization Info 폼 종료 */}
          {/* localization 폼 그룹 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
              marginTop: "16px",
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
          {/* localization 폼 그룹 제목 종료 */}
          {/* localization 폼 리스트 시작 */}
          <div>
            {/* localization 폼 리스트 group1 시작 */}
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
                        ASLAM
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
            {/* localization 폼 리스트 group1 종료 */}
            {/* localization 폼 리스트 group2 시작 */}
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
                        Ez-SLAM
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
            {/* localization 폼 리스트 group2 종료 */}
          </div>
          {/* localization 폼 리스트 종료 */}
        </Form>
      </Space>
    </>
  );
}

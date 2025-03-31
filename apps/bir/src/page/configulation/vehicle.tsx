import React, { useRef, useState } from "react";
import {
  Space,
  Card,
  message,
  Tooltip,
  Form,
  Button,
  Input,
  Switch,
  Typography,
  InputNumber,
  Divider,
  Select,
  Tag,
  Popconfirm,
} from "antd";
import {
  InfoCircleTwoTone,
  QuestionCircleTwoTone,
  PlusCircleTwoTone,
  CloseOutlined,
  CaretRightOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  DownOutlined,
  UpOutlined,
} from "@ant-design/icons";
import type { InputRef } from "antd";

import { MdHelp } from "react-icons/md";
import styled from "styled-components";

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
  width: 100%; /* 부모 너비를 모두 사용 */
  justify-content: space-between;
`;

let index = 0;

export default function Vehicle() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  const [typeItems, setTypeItems] = useState(["Lift", "Towed", "etc ..."]);
  const [modelItems, setModelItems] = useState(["TN", "SY", "KS", "etc ..."]);
  const [shapeItems, setShapeItems] = useState([
    "원형",
    "정사각형",
    "직사각형",
    "etc ...",
  ]);
  const [typeName, setTypeName] = useState("");
  const [modelName, setModelName] = useState("");
  const [shapeName, setShapeName] = useState("");
  const inputTypeRef = useRef<InputRef>(null);
  const inputModelRef = useRef<InputRef>(null);
  const inputShapeRef = useRef<InputRef>(null);

  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
  const [collapsedGeometry, setCollapsedGeometry] = useState<{
    [key: number]: boolean;
  }>({});

  const onTypeNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTypeName(event.target.value);
  };
  const onModelNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setModelName(event.target.value);
  };
  const onModelShapeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setShapeName(event.target.value);
  };

  const addTypeItem = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    setTypeItems([...typeItems, typeName || `New item ${index++}`]);
    setTypeName("");
    setTimeout(() => {
      inputTypeRef.current?.focus();
    }, 0);
  };

  const addModelItem = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    setModelItems([...modelItems, modelName || `New item ${index++}`]);
    setModelName("");
    setTimeout(() => {
      inputModelRef.current?.focus();
    }, 0);
  };

  const addShapeItem = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    setShapeItems([...shapeItems, shapeName || `New item ${index++}`]);
    setShapeName("");
    setTimeout(() => {
      inputShapeRef.current?.focus();
    }, 0);
  };

  const success = () => {
    messageApi.open({
      type: "success",
      content: "요소가 추가 됩니다",
    });
  };

  // GEOMETRY 카드 토글 함수
  const toggleGeometryCollapse = (fieldName: number) => {
    setCollapsedGeometry((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> The used vehicle type and
          odometry input.
        </div>
        <Form
          {...layout}
          form={form}
          name="dynamic_form_complex"
          onFinish={onFinish}
          autoComplete="off"
          initialValues={{ geometryItems: [{}] }} // 초기값
        >
          {/* Vehicle Info 폼 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
            }}
          >
            <span style={{ color: "#FFF" }}>Base Info. </span>
            <Tooltip title="Vehicle Base Information">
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
          {/* Vehicle Info 폼 제목 종료 */}
          {/* Vehicle Info 폼 시작 */}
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
                      placeholder="Vehicle Type"
                      defaultValue="Lift"
                      dropdownRender={(menu) => (
                        <>
                          {menu}
                          <Divider style={{ margin: "8px 0" }} />
                          <Space style={{ padding: "0 8px 4px" }}>
                            <Input
                              placeholder="Please enter item"
                              ref={inputTypeRef}
                              value={typeName}
                              onChange={onTypeNameChange}
                              onKeyDown={(e) => e.stopPropagation()}
                            />
                            <Button
                              type="text"
                              icon={<PlusOutlined />}
                              onClick={addTypeItem}
                            >
                              Add Vehicle Type
                            </Button>
                          </Space>
                        </>
                      )}
                      options={typeItems.map((item) => ({
                        label: item,
                        value: item,
                      }))}
                    />
                    <Tooltip title="Vehicle Type">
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
                <Form.Item label="Model" name="model">
                  <HorizonDiv>
                    <Select
                      style={{ width: 300 }}
                      placeholder="Vehicle Model Name"
                      defaultValue="TN"
                      dropdownRender={(menu) => (
                        <>
                          {menu}
                          <Divider style={{ margin: "8px 0" }} />
                          <Space style={{ padding: "0 8px 4px" }}>
                            <Input
                              placeholder="Please enter item"
                              ref={inputModelRef}
                              value={modelName}
                              onChange={onModelNameChange}
                              onKeyDown={(e) => e.stopPropagation()}
                            />
                            <Button
                              type="text"
                              icon={<PlusOutlined />}
                              onClick={addModelItem}
                            >
                              Add Vehicle Model
                            </Button>
                          </Space>
                        </>
                      )}
                      options={modelItems.map((item) => ({
                        label: item,
                        value: item,
                      }))}
                    />
                    <Tooltip title="Vehicle Model Name">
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
          {/* Vehicle Info 폼 종료 */}

          {/* Gerometry 폼 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
              marginTop: "16px",
            }}
          >
            <span style={{ color: "#FFF" }}>GEOMETRYs </span>
            <Tooltip title="List of geometry sensors on the vehicle.">
              <MdHelp
                style={{
                  fontSize: "20px",
                  color: "#FFF",
                  verticalAlign: "middle",
                  paddingBottom: "2px",
                }}
              />
            </Tooltip>
            <span style={{ float: "right" }}>
              <Form.List name="geometryItems">
                {(_, { add }) => (
                  <PlusCircleTwoTone
                    style={{ fontSize: "20px" }}
                    onClick={() => {
                      add(); // Form.List의 add 함수 호출
                    }}
                  />
                )}
              </Form.List>
            </span>
          </div>
          {/* Geometry 폼 제목 종료 */}
          {/* Geometry 폼 리스트 시작 */}
          <div>
            <Form.List name="geometryItems">
              {(fields, { add, remove }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                  }}
                >
                  {fields.map((field) => (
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
                          geometry_{field.name + 1}
                          {collapsedGeometry[field.name] ? (
                            <DownOutlined
                              onClick={() => toggleGeometryCollapse(field.name)}
                            />
                          ) : (
                            <UpOutlined
                              onClick={() => toggleGeometryCollapse(field.name)}
                            />
                          )}
                        </span>
                      }
                      key={field.key}
                      extra={
                        <Popconfirm
                          title="삭제 하시겠습니까?"
                          okText="네"
                          cancelText="아니요"
                          onConfirm={() => remove(field.name)}
                        >
                          <CloseOutlined />
                        </Popconfirm>
                      }
                    >
                      {!collapsedGeometry[field.name] && (
                        <>
                          <Form.Item label="Type" name={[field.name, "shape"]}>
                            <HorizonDiv>
                              <Select
                                style={{ width: 300 }}
                                placeholder="Vehicle Shape"
                                defaultValue="원형"
                                dropdownRender={(menu) => (
                                  <>
                                    {menu}
                                    <Divider style={{ margin: "8px 0" }} />
                                    <Space style={{ padding: "0 8px 4px" }}>
                                      <Input
                                        placeholder="Please enter item"
                                        ref={inputShapeRef}
                                        value={shapeName}
                                        onChange={onModelShapeChange}
                                        onKeyDown={(e) => e.stopPropagation()}
                                      />
                                      <Button
                                        type="text"
                                        icon={<PlusOutlined />}
                                        onClick={addShapeItem}
                                      >
                                        Add Vehicle Shape
                                      </Button>
                                    </Space>
                                  </>
                                )}
                                options={shapeItems.map((item) => ({
                                  label: item,
                                  value: item,
                                }))}
                              />
                              <Tooltip title="Vehicle Model Shape">
                                <MdHelp
                                  style={{
                                    fontSize: "20px",
                                    color: "#000",
                                    verticalAlign: "middle",
                                    paddingBottom: "2px",
                                  }}
                                />
                              </Tooltip>
                              <Button
                                size="small"
                                style={{ marginLeft: "auto" }}
                              >
                                초기화
                              </Button>
                            </HorizonDiv>
                          </Form.Item>
                          <Form.Item
                            label="Footprint"
                            name={[field.name, "footPrint"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="[ [0.8, 0.45], [-0.8, 0.45], [-0.8, -0.45], [0.8, -0.45] ]"
                              />
                              <Tooltip title="FootPrint">
                                <MdHelp
                                  style={{
                                    fontSize: "20px",
                                    color: "#000",
                                    verticalAlign: "middle",
                                    paddingBottom: "2px",
                                  }}
                                />
                              </Tooltip>
                              <Button
                                size="small"
                                style={{ marginLeft: "auto" }}
                              >
                                초기화
                              </Button>
                            </HorizonDiv>
                          </Form.Item>
                          <Form.Item
                            label="Center"
                            name={[field.name, "center1"]}
                          >
                            <HorizonDiv>
                              <InputNumber defaultValue="0.1" />
                              <Tooltip title="Cener1">
                                <MdHelp
                                  style={{
                                    fontSize: "20px",
                                    color: "#000",
                                    verticalAlign: "middle",
                                    paddingBottom: "2px",
                                  }}
                                />
                              </Tooltip>
                              <Button
                                size="small"
                                style={{ marginLeft: "auto" }}
                              >
                                초기화
                              </Button>
                            </HorizonDiv>
                          </Form.Item>
                          <Form.Item label=" " name={[field.name, "center2"]}>
                            <HorizonDiv>
                              <InputNumber defaultValue="0.0" />
                              <Tooltip title="Cener2">
                                <MdHelp
                                  style={{
                                    fontSize: "20px",
                                    color: "#000",
                                    verticalAlign: "middle",
                                    paddingBottom: "2px",
                                  }}
                                />
                              </Tooltip>
                              <Button
                                size="small"
                                style={{ marginLeft: "auto" }}
                              >
                                초기화
                              </Button>
                            </HorizonDiv>
                          </Form.Item>
                          <Form.Item
                            label="Length"
                            name={[field.name, "length"]}
                          >
                            <HorizonDiv>
                              <InputNumber defaultValue="0.54" />
                              <Tooltip title="Length">
                                <MdHelp
                                  style={{
                                    fontSize: "20px",
                                    color: "#000",
                                    verticalAlign: "middle",
                                    paddingBottom: "2px",
                                  }}
                                />
                              </Tooltip>
                              <Button
                                size="small"
                                style={{ marginLeft: "auto" }}
                              >
                                초기화
                              </Button>
                            </HorizonDiv>
                          </Form.Item>
                          <Form.Item label="Width" name={[field.name, "width"]}>
                            <HorizonDiv>
                              <InputNumber defaultValue="0.54" />
                              <Tooltip title="Width">
                                <MdHelp
                                  style={{
                                    fontSize: "20px",
                                    color: "#000",
                                    verticalAlign: "middle",
                                    paddingBottom: "2px",
                                  }}
                                />
                              </Tooltip>
                              <Button
                                size="small"
                                style={{ marginLeft: "auto" }}
                              >
                                초기화
                              </Button>
                            </HorizonDiv>
                          </Form.Item>
                        </>
                      )}
                    </Card>
                  ))}

                  {/* <Button type="dashed" onClick={() => add()} block>
                      + Add Item
                    </Button> */}
                </div>
              )}
            </Form.List>
          </div>
          {/* Camera 폼 리스트 종료 */}
        </Form>
      </Space>
    </>
  );
}

import React, { useRef, useState, useEffect } from "react";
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
  Alert,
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
import {
  ROBOT_TYPE_CIRCULAR,
  ROBOT_TYPE_RECTANGULAR,
  ROBOT_TYPE_LIST,
} from "../../constants/configulation";

import { MdHelp } from "react-icons/md";
import styled from "styled-components";

interface GeometryItem {
  type: string;
  centerX?: number;
  centerY?: number;
  radius?: number;
  length?: number;
  width?: number;
}

interface FormValues {
  geometryItems: GeometryItem[];
}

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 20 },
};

const onFinish = (values: any) => {
  console.log(values);
};

const onFormChange = () => {
  console.log("vehicle.onFormChange 실행");
};

const onRemove = (fieldName: number) => {
  // remove(fieldName);
  // setCollapsedGeometry((prev) => {
  //   const newState = { ...prev };
  //   delete newState[fieldName];
  //   return newState;
  // });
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

  const [typeItems, setTypeItems] = useState(["LIFT", "TOW", "C/V", "etc"]);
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

  useEffect(() => {
    // form 초기값 설정
    form.setFieldsValue({
      geometryItems: [
        {
          type: ROBOT_TYPE_RECTANGULAR,
          centerX: 0.0,
          centerY: 0.0,
          radius: 0.5,
          length: 0.5,
          width: 0.5,
        },
      ],
    });
    onFormChange();
  }, []);

  const info = () => {
    messageApi.info("적용될 예정 입니다");
  };

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> The used vehicle type and
          input.
        </div>
        <Form
          {...layout}
          form={form}
          name="vehicle_form_complex"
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
            <span style={{ color: "#FFF" }}>Vehicle Info. </span>
            <Tooltip title="Wheel Base Information">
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
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Select
                        style={{ width: 300 }}
                        placeholder="Wheel Type"
                        options={typeItems.map((item) => ({
                          label: item,
                          value: item,
                        }))}
                        defaultValue={`LIFT`}
                      />
                      <Tooltip title="TYPE">
                        <MdHelp
                          style={{
                            fontSize: "20px",
                            color: "#000",
                            verticalAlign: "middle",
                            paddingBottom: "2px",
                          }}
                        />
                      </Tooltip>
                    </div>
                    {/* <Button size="small" style={{ marginLeft: "auto" }}>
                      초기화
                    </Button> */}
                  </HorizonDiv>
                </Form.Item>
                <Form.Item label="Site" name="site">
                  <HorizonDiv>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Input
                        // value={wheelInfo.distanceX}
                        // onChange={(value) =>
                        //   handleInputNumberChange(["distanceX"], value)
                        // }
                        style={{ width: "300px" }}
                        defaultValue={`TN`}
                      />
                      <Tooltip title="SITE">
                        <MdHelp
                          style={{
                            fontSize: "20px",
                            color: "#000",
                            verticalAlign: "middle",
                            paddingBottom: "2px",
                          }}
                        />
                      </Tooltip>
                    </div>
                    {/* <Button size="small" style={{ marginLeft: "auto" }}>
                      초기화
                    </Button> */}
                  </HorizonDiv>
                </Form.Item>
                <Form.Item label="Name" name="name">
                  <HorizonDiv>
                    <InputNumber
                      // value={wheelInfo.distanceY}
                      // onChange={(value) =>
                      //   handleInputNumberChange(["distanceY"], value)
                      // }
                      style={{ width: "300px" }}
                      defaultValue={`ARM01`}
                    />
                    <Tooltip title="NAME">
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
                  {fields.map((field, index) => (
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
                          geometry{field.name + 1}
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
                          onConfirm={() => {
                            remove(field.name);
                            setCollapsedGeometry((prev) => {
                              const newState = { ...prev };
                              delete newState[field.name];
                              return newState;
                            });
                          }}
                        >
                          <CloseOutlined />
                        </Popconfirm>
                      }
                    >
                      {!collapsedGeometry[field.name] && (
                        <>
                          <Form.Item label="Type" name={[field.name, "type"]}>
                            <HorizonDiv>
                              <Select
                                style={{ width: 300 }}
                                placeholder="Robot Shape"
                                defaultValue={ROBOT_TYPE_RECTANGULAR}
                                options={ROBOT_TYPE_LIST.map((item) => ({
                                  label: item,
                                  value: item,
                                }))}
                                onChange={
                                  info

                                  // form.setFieldsValue({
                                  //   geometryItems: {
                                  //     [field.name]: {
                                  //       type: value,
                                  //     },
                                  //   },
                                  // });
                                  // console.log(
                                  //   "Form Values:",
                                  //   form.getFieldsValue()
                                  // ); // 전체 폼 값
                                }
                              />
                              <Tooltip title="Robot Shape">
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

                          <Form.Item noStyle shouldUpdate>
                            {({ getFieldValue }) => {
                              const type =
                                getFieldValue([
                                  "geometryItems",
                                  field.name,
                                  "type",
                                ]) || ROBOT_TYPE_RECTANGULAR;

                              // console.log("type ::::: ", type);

                              return (
                                <>
                                  <Form.Item
                                    label="Center.X"
                                    name={[field.name, "centerX"]}
                                  >
                                    <HorizonDiv>
                                      <InputNumber
                                        step={0.1}
                                        defaultValue="0.0"
                                      />
                                      <Tooltip title="Robot center x in meter">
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
                                    label="Center.Y"
                                    name={[field.name, "centerY"]}
                                  >
                                    <HorizonDiv>
                                      <InputNumber
                                        step={0.1}
                                        defaultValue="0.1"
                                      />
                                      <Tooltip title="Robot center y in meter">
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

                                  {type == ROBOT_TYPE_CIRCULAR && (
                                    <Form.Item
                                      label="Radius"
                                      name={[field.name, "radius"]}
                                    >
                                      <HorizonDiv>
                                        <InputNumber
                                          step={0.1}
                                          defaultValue="0.5"
                                        />
                                        <Tooltip title="Robot radius in meter">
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
                                  )}

                                  {type == ROBOT_TYPE_RECTANGULAR && (
                                    <>
                                      <Form.Item
                                        label="Length"
                                        name={[field.name, "length"]}
                                      >
                                        <HorizonDiv>
                                          <InputNumber
                                            step={0.1}
                                            defaultValue="0.5"
                                          />
                                          <Tooltip title="Robot length y in meter">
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
                                        label="Width"
                                        name={[field.name, "width"]}
                                      >
                                        <HorizonDiv>
                                          <InputNumber
                                            step={0.1}
                                            defaultValue="0.5"
                                          />
                                          <Tooltip title="Robot width y">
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
                                </>
                              );
                            }}
                          </Form.Item>
                        </>
                      )}
                    </Card>
                  ))}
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

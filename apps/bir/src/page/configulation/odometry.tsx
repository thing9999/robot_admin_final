import React, { useRef, useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  Space,
  Card,
  message,
  Tooltip,
  Form,
  Button,
  Input,
  InputNumber,
  Divider,
  Select,
  Tag,
  Popconfirm,
} from "antd";
import {
  InfoCircleTwoTone,
  PlusCircleTwoTone,
  DownOutlined,
  UpOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { savedOdomStatus } from "../../reducer/odomReducer";
import { savedModuleStatus } from "../../reducer/moduleReducer";
import robotData from "./data/robotData_Origin.json";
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

export default function Odometry() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  const [typeItems, setTypeItems] = useState([
    "Differencial",
    "Mecanum",
    "etc ...",
  ]);
  const [wheelPositionItems, setWheelPositionItems] = useState([
    "front_right",
    "front_left",
    "middle_right",
    "middle_left",
    "rear_right",
    "rear_left",
  ]);
  // const [typeName, setTypeName] = useState("");
  // const [modelName, setModelName] = useState("");
  // const [shapeName, setShapeName] = useState("");
  // const inputTypeRef = useRef<InputRef>(null);
  // const inputModelRef = useRef<InputRef>(null);
  // const inputShapeRef = useRef<InputRef>(null);

  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
  const [collapsedModule, setCollapsedModule] = useState<{
    [key: number]: boolean;
  }>({});

  const onFormChange = () => {
    console.log("odometry.onFormChange 실행");
    const odomInfo = {};
    // dispatch(savedOdomStatus(odomInfo));

    // const focusInfo = {
    //   tab: "odometry",
    //   module: "wheel",
    //   index: 0,
    // };
    // dispatch(savedModuleStatus(focusInfo));
    // const robotInfo = JSON.parse(JSON.stringify(robotData));
    // const robotForm = form.getFieldsValue();
    // robotInfo.sensors.wheels = robotForm.wheelItems;
    // dispatch(savedModuleStatus(robotInfo));
  };

  useEffect(() => {
    // 최초 데이터를 store에 전달
    onFormChange();

    // 최초 focus 정보를 store에 전달
    odometryModuleFocus("odometry", "wheel", 0);
  }, []);

  const odometryModuleFocus = (tab: string, module: string, index: number) => {
    const focusInfo = {
      tab,
      module,
      index,
    };
    // focus info 데이터를 store에 전달
    dispatch(savedModuleStatus(focusInfo));
  };

  // GEOMETRY 카드 토글 함수
  const toggleModuleCollapse = (fieldName: number) => {
    setCollapsedModule((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> 로봇 바퀴 및 odometry
          정보에 대한 설정
        </div>
        <Form
          {...layout}
          form={form}
          name="odometry_form_complex"
          onFinish={onFinish}
          autoComplete="off"
          initialValues={{ wheelItems: [{}] }} // 초기값
        >
          {/* Wheel Info 폼 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
            }}
          >
            <span style={{ color: "#FFF" }}>Wheel Info. </span>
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
          {/* Wheel Info 폼 제목 종료 */}
          {/* Wheel Info 폼 시작 */}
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
                      placeholder="Wheel Type"
                      defaultValue="Differencial"
                      // dropdownRender={(menu) => (
                      //   <>
                      //     {menu}
                      //     <Divider style={{ margin: "8px 0" }} />
                      //     <Space style={{ padding: "0 8px 4px" }}>
                      //       <Input
                      //         placeholder="Please enter item"
                      //         ref={inputTypeRef}
                      //         value={typeName}
                      //         onChange={onTypeNameChange}
                      //         onKeyDown={(e) => e.stopPropagation()}
                      //       />
                      //       <Button
                      //         type="text"
                      //         icon={<PlusOutlined />}
                      //         onClick={addTypeItem}
                      //       >
                      //         Add Vehicle Type
                      //       </Button>
                      //     </Space>
                      //   </>
                      // )}
                      options={typeItems.map((item) => ({
                        label: item,
                        value: item,
                      }))}
                    />
                    <Tooltip title="Wheel Type">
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
                <Form.Item label="Distance X">
                  <HorizonDiv>
                    <InputNumber
                      step={0.001}
                      defaultValue={0.518}
                      // onChange={(value: any) =>
                      //   handleInputNumberChange(
                      //     "lidar",
                      //     "poseX",
                      //     field.name,
                      //     value
                      //   )
                      // }
                    />
                    <Tooltip title="X Distance between wheels">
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
                <Form.Item label="Distance Y">
                  <HorizonDiv>
                    <InputNumber
                      step={0.001}
                      defaultValue={0.0}
                      // onChange={(value: any) =>
                      //   handleInputNumberChange(
                      //     "lidar",
                      //     "poseX",
                      //     field.name,
                      //     value
                      //   )
                      // }
                    />
                    <Tooltip title="Y Distance between wheels">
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
          {/* Wheel Info 폼 종료 */}
          {/* Wheel 폼 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
              marginTop: "16px",
            }}
          >
            <span style={{ color: "#FFF" }}>Wheels </span>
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
              <Form.List name="wheelItems">
                {(_, { add }) => (
                  <PlusCircleTwoTone
                    style={{ fontSize: "20px" }}
                    onClick={() => {
                      if (_.length === 6) {
                        messageApi.warning(
                          "최대 6개의 바퀴만 추가할 수 있습니다."
                        );
                        return;
                      }
                      add(); // Form.List의 add 함수 호출
                    }}
                  />
                )}
              </Form.List>
            </span>
          </div>
          {/* Wheel 폼 제목 종료 */}
          {/* Wheel 폼 리스트 시작 */}
          <div>
            <Form.List name="wheelItems">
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
                      onFocus={() => {
                        odometryModuleFocus("odometry", "wheel", index);
                      }}
                      title={
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          wheel{field.name + 1}
                          {collapsedModule[field.name] ? (
                            <DownOutlined
                              onClick={() => toggleModuleCollapse(field.name)}
                            />
                          ) : (
                            <UpOutlined
                              onClick={() => toggleModuleCollapse(field.name)}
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
                      {!collapsedModule[field.name] && (
                        <>
                          <Form.Item label="Name" name={[field.name, "shape"]}>
                            <HorizonDiv>
                              <Select
                                style={{ width: 300 }}
                                placeholder="Wheel Name"
                                defaultValue="front_right"
                                // dropdownRender={(menu) => (
                                //   <>
                                //     {menu}
                                //     <Divider style={{ margin: "8px 0" }} />
                                //     <Space style={{ padding: "0 8px 4px" }}>
                                //       <Input
                                //         placeholder="Please enter item"
                                //         ref={inputShapeRef}
                                //         value={shapeName}
                                //         onChange={onModelShapeChange}
                                //         onKeyDown={(e) => e.stopPropagation()}
                                //       />
                                //       <Button
                                //         type="text"
                                //         icon={<PlusOutlined />}
                                //         onClick={addShapeItem}
                                //       >
                                //         Add Vehicle Shape
                                //       </Button>
                                //     </Space>
                                //   </>
                                // )}
                                options={wheelPositionItems.map((item) => ({
                                  label: item,
                                  value: item,
                                }))}
                              />
                              <Tooltip title="Wheel Name">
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
                            label="Radius"
                            name={[field.name, "radius"]}
                          >
                            <HorizonDiv>
                              <InputNumber step={0.001} defaultValue="0.152" />
                              <Tooltip title="Wheel radius in meter">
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

                          <Form.Item label="X" name={[field.name, "x"]}>
                            <HorizonDiv>
                              <InputNumber step={0.1} defaultValue="0.0" />
                              <Tooltip title="X axis of Wheel position">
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

                          <Form.Item label="Y" name={[field.name, "y"]}>
                            <HorizonDiv>
                              <InputNumber step={0.1} defaultValue="0.0" />
                              <Tooltip title="Y axis of Wheel position">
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

                          <Form.Item label="Yaw" name={[field.name, "yaw"]}>
                            <HorizonDiv>
                              <InputNumber step={1} defaultValue="90" />
                              <Tooltip title="Angle of Wheel position">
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
          {/* Wheel 폼 리스트 종료 */}
        </Form>
      </Space>
    </>
  );
}

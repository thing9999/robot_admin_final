import React, { useRef, useState, useEffect, useLayoutEffect } from "react";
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
import { Wheel } from "./model/robotData";
import { MdHelp } from "react-icons/md";
import styled from "styled-components";
import { savedRobotStatus } from "../../reducer/configReducer";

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
  const [form_odom] = Form.useForm();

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

  // const onFormChange = () => {
  //   console.log("odometry.onFormChange 실행");
  //   const odomInfo = {};
  //   // dispatch(savedOdomStatus(odomInfo));

  //   // const focusInfo = {
  //   //   tab: "odometry",
  //   //   module: "wheel",
  //   //   index: 0,
  //   // };
  //   // dispatch(savedModuleStatus(focusInfo));
  //   // const robotInfo = JSON.parse(JSON.stringify(robotData));
  //   // console.log("robotInfo ::: ", robotInfo);
  //   // const robotForm = form_odom.getFieldsValue();
  //   // robotInfo.sensors.wheels = robotForm.wheelItems;
  //   // dispatch(savedModuleStatus(robotInfo));
  // };

  const [wheelsItemsState, setWheelsItemsState] = useState({});

  // InputNumber 값 변경 시 Form 상태 업데이트
  const handleInputNumberChange = (
    module: string,
    fieldName: string,
    index: number,
    value: number | null
  ) => {
    form_odom.setFieldsValue({
      wheelItems: {
        [index]: {
          [fieldName]: value,
        },
      },
    });

    const robotInfo = JSON.parse(JSON.stringify(robotData));
    const odomForm = form_odom.getFieldsValue();
    robotInfo.sensors.wheels = odomForm.wheelItems;
    dispatch(savedRobotStatus(robotInfo));
  };

  useEffect(() => {
    console.log("useEffect.form_odom ::: 실행");

    // Robot Info 가져오기
    const robotInfo = JSON.parse(JSON.stringify(robotData));

    // "wheel"로 시작하는 키값을 가진 리스트 추출
    const sensors: any = robotData.sensors;

    // Form 초기값 설정
    const wheelsArray = [
      {
        frame_id: "front_right",
        ip_address: "192.168.0.102",
        radius: 0.001,
        poseX: 0.5600000023841858,
        poseY: 0.56,
        poseYaw: 0.0,
        topic_name: "front_right",
        type: "Differencial",
      },
      {
        frame_id: "front_left",
        ip_address: "192.168.0.102",
        radius: 0.001,
        poseX: -0.560000002384185,
        poseY: 0.56,
        poseYaw: 0.0,
        topic_name: "front_left",
        type: "Differencial",
      },
      {
        frame_id: "rear_right",
        ip_address: "192.168.0.102",
        radius: 0.001,
        poseX: 0.560000002384185,
        poseY: -0.56,
        poseYaw: 0.0,
        topic_name: "rear_right",
        type: "Differencial",
      },
      {
        frame_id: "rear_left",
        ip_address: "192.168.0.102",
        radius: 0.001,
        poseX: -0.560000002384185,
        poseY: -0.56,
        poseYaw: 0.0,
        topic_name: "rear_left",
        type: "Differencial",
      },
    ];

    const initialValues = {
      type: "Differencial",
      distanceX: 0.1,
      distanceY: 0.1,
      wheelItems: wheelsArray.map((wheel) => ({
        type: wheel.type,
        topic_name: wheel.topic_name,
        frame_id: wheel.frame_id,
        ip_address: wheel.ip_address,
        radius: wheel.radius, // radius 추가
        poseX: wheel.poseX,
        poseY: wheel.poseY,
        poseYaw: wheel.poseYaw,
      })),
    };

    // Form 초기화 후 값 설정
    form_odom.setFieldsValue(initialValues);
    console.log(
      "Form values after setFieldsValue:",
      form_odom.getFieldsValue()
    );

    // 상태 업데이트
    setWheelsItemsState(initialValues);

    // 최초 focus 정보를 store에 전달
    odometryModuleFocus("odometry", "wheel", 0);

    // 최초 robotInfo 정보를 store에 전달
    const odomForm = form_odom.getFieldsValue();
    robotInfo.sensors.wheels = odomForm.wheelItems;
    dispatch(savedRobotStatus(robotInfo));
  }, [form_odom, dispatch]);

  const odometryModuleFocus = (tab: string, module: string, index: number) => {
    const focusInfo = { tab, module, index };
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
          form={form_odom}
          id="odometry_form_complex"
          name="odometry_form_complex"
          onFinish={onFinish}
          autoComplete="off"
          initialValues={{}}
          onValuesChange={(changedValues, allValues) => {
            console.log("onValuesChange - Changed values:", changedValues);
            console.log("onValuesChange - All values:", allValues);
          }}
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
                <Form.Item label="Distance X" name="distanceX">
                  <HorizonDiv>
                    <InputNumber
                      step={0.001}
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
                <Form.Item label="Distance Y" name="distanceY">
                  <HorizonDiv>
                    <InputNumber
                      step={0.001}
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
                  {fields.map((field, index) => {
                    console.log(
                      `Field ${field.name} values:`,
                      form_odom.getFieldValue(["wheelItems", field.name])
                    );
                    return (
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
                            <Form.Item
                              label="Name"
                              name={[field.name, "topic_name"]}
                            >
                              <HorizonDiv>
                                <Select
                                  style={{ width: 300 }}
                                  placeholder="Wheel Name"
                                  // defaultValue={
                                  //   form.getFieldValue([
                                  //     "wheelItems",
                                  //     field.name,
                                  //     "topic_name",
                                  //   ]) || wheelPositionItems[0]
                                  // }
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
                                <InputNumber
                                  step={0.001}
                                  // defaultValue={
                                  //   form.getFieldValue([
                                  //     "wheelItems",
                                  //     field.name,
                                  //     "radius",
                                  //   ]) || 0.152
                                  // }
                                />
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

                            <Form.Item label="X" name={[field.name, "poseX"]}>
                              <HorizonDiv>
                                <InputNumber step={0.1} />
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

                            <Form.Item label="Y" name={[field.name, "poseY"]}>
                              <HorizonDiv>
                                <InputNumber step={0.1} />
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

                            <Form.Item
                              label="Yaw"
                              name={[field.name, "poseYaw"]}
                            >
                              <HorizonDiv>
                                <InputNumber step={1} />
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
                    );
                  })}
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

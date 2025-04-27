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
    const fieldPath = ["lidarItems", index, fieldName];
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

  useLayoutEffect(() => {
    // Robot Info 가져오기
    const robotInfo = JSON.parse(JSON.stringify(robotData));

    // "wheel"로 시작하는 키값을 가진 리스트 추출
    const sensors: any = robotData.sensors;
    // const wheelsArray: Wheel[] = Object.keys(sensors)
    //   .filter((key) => key.startsWith("wheel"))
    //   .map((key) => sensors[key] as Wheel);

    // console.log("wheelsArray ::: ", wheelsArray);

    // 상태 업데이트
    // setWheelsItems(wheelsArray);

    // console.log("wheelsItems ::: ", wheelsItems);

    // console.log("wheelsArray[0] ::: ", wheelsArray[0]);

    // Form 초기값 설정
    // const formValues = {
    //   type: "Differencial",
    //   distanceX: 0.528,
    //   distanceY: 0.9,
    //   wheelItems: wheelsArray.map((wheel) => {
    //     const wheelData = {
    //       topic_name: wheel.topic_name,
    //       radius: wheel.radius,
    //       pose: {
    //         x: wheel.pose.x,
    //         y: wheel.pose.y,
    //         yaw: wheel.pose.yaw,
    //       },
    //     };
    //     console.log("wheelData:", wheelData);
    //     return wheelData;
    //   }),
    // };
    // const formValues = {
    //   type: "Differencial",
    //   distanceX: 0.528,
    //   distanceY: 0.9,
    //   wheelItems: wheelsArray.map((wheel) => ({
    //     topic_name: wheel.topic_name,
    //     radius: wheel.radius,
    //     pose: {
    //       x: wheel.pose.x,
    //       y: wheel.pose.y,
    //       yaw: wheel.pose.yaw,
    //     },
    //   })),
    // };

    // Form 초기값 설정
    const wheelsArray = [
      {
        frame_id: "front_right",
        ip_address: "192.168.0.102",
        radius: 0.001,
        pose: {
          x: 0.5600000023841858,
          y: 0.56,
          yaw: 0.0,
        },
        topic_name: "front_right",
        type: "Differencial",
      },
      {
        frame_id: "front_left",
        ip_address: "192.168.0.102",
        radius: 0.001,
        pose: {
          x: -0.5600000023841858,
          y: 0.56,
          yaw: 0.0,
        },
        topic_name: "front_left",
        type: "Differencial",
      },
      {
        frame_id: "rear_right",
        ip_address: "192.168.0.102",
        radius: 0.001,
        pose: {
          x: 0.5600000023841858,
          y: -0.56,
          yaw: 0.0,
        },
        topic_name: "rear_right",
        type: "Differencial",
      },
      {
        frame_id: "rear_left",
        ip_address: "192.168.0.102",
        radius: 0.001,
        pose: {
          x: -0.5600000023841858,
          y: -0.56,
          yaw: 0.0,
        },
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
        poseX: wheel.pose.x,
        poseY: wheel.pose.y,
        poseYaw: wheel.pose.yaw,
      })),
    };

    // 상태 업데이트
    setWheelsItemsState(initialValues);

    // form_odom.setFieldsValue(formValues);

    // form.setFieldsValue({
    //   wheelItems: wheelsArray.map((wheel) => {
    //     const wheelData = {
    //       topic_name: wheel.topic_name,
    //       radius: wheel.radius,
    //       pose: {
    //         x: wheel.pose.x,
    //         y: wheel.pose.y,
    //         yaw: wheel.pose.yaw,
    //       },
    //     };
    //     console.log("wheelData:", wheelData);
    //     return wheelData;
    //   }),
    // });

    // Form 초기화 후 값 설정
    form_odom.setFieldsValue(initialValues);

    // 렌더링 후 확인
    // setTimeout(() => {
    //   console.log("Form values after render:", form_odom.getFieldsValue());
    // }, 0);
    // 최초 focus 정보를 store에 전달
    odometryModuleFocus("odometry", "wheel", 0);

    // console.log("wheelsArray ::: ", wheelsArray);

    const odomForm = form_odom.getFieldsValue();
    robotInfo.sensors.wheels = odomForm.wheelItems;
    dispatch(savedRobotStatus(robotInfo));
  }, [form_odom]);

  // useEffect(() => {
  //   // wheelsItems 상태가 업데이트된 후 확인
  //   console.log("wheelsItems updated ::: ", wheelsItems);
  // }, [wheelsItems]); // wheelsItems가 변경될 때마다 로그 출력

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
          name="odometry_form_complex"
          onFinish={onFinish}
          autoComplete="off"
          initialValues={{
            type: "Differential",
            distanceX: 0.1,
            distanceY: 0.1,
            wheelItems: [], // 초기값 설정
          }}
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
                      defaultValue={`Differencial`}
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
                      defaultValue={0.518} // 동적으로 기본값 설정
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
            {/* <Form.List name="wheelItems">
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

                            <Form.Item
                              label="X"
                              name={[field.name, "pose", "x"]}
                            >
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

                            <Form.Item
                              label="Y"
                              name={[field.name, "pose", "y"]}
                            >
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
                              name={[field.name, "pose", "yaw"]}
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
            </Form.List> */}

            <Form.List name="wheelItems">
              {(fields, { add, remove }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                  }}
                >
                  <Card
                    style={{ width: "100%" }}
                    size="small"
                    onFocus={() => {
                      odometryModuleFocus("odometry", "wheel", 0);
                    }}
                    title={
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        wheel{0 + 1}
                        {collapsedModule[0] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse(0)}
                          />
                        ) : (
                          <UpOutlined onClick={() => toggleModuleCollapse(0)} />
                        )}
                      </span>
                    }
                    key={0}
                    extra={
                      <Popconfirm
                        title="삭제 하시겠습니까?"
                        okText="네"
                        cancelText="아니요"
                        onConfirm={() => remove(0)}
                      >
                        <CloseOutlined />
                      </Popconfirm>
                    }
                  >
                    {!collapsedModule[0] && (
                      <>
                        <Form.Item label="Name" name={[0, "topic_name"]}>
                          <HorizonDiv>
                            <Select
                              style={{ width: 300 }}
                              placeholder="Wheel Name"
                              options={wheelPositionItems.map((item) => ({
                                label: item,
                                value: item,
                              }))}
                              defaultValue={`front_right`}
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Radius" name={[0, "radius"]}>
                          <HorizonDiv>
                            <InputNumber step={0.001} defaultValue={0.001} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="X" name={[0, "poseX"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseX",
                                  0,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Y" name={[0, "poseY"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseY",
                                  0,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Yaw" name={[0, "poseYaw"]}>
                          <HorizonDiv>
                            <InputNumber step={1} defaultValue={0.0} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>
                      </>
                    )}
                  </Card>

                  <Card
                    style={{ width: "100%" }}
                    size="small"
                    onFocus={() => {
                      odometryModuleFocus("odometry", "wheel", 1);
                    }}
                    title={
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        wheel{1 + 1}
                        {collapsedModule[1] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse(1)}
                          />
                        ) : (
                          <UpOutlined onClick={() => toggleModuleCollapse(1)} />
                        )}
                      </span>
                    }
                    key={1}
                    extra={
                      <Popconfirm
                        title="삭제 하시겠습니까?"
                        okText="네"
                        cancelText="아니요"
                        onConfirm={() => remove(1)}
                      >
                        <CloseOutlined />
                      </Popconfirm>
                    }
                  >
                    {!collapsedModule[1] && (
                      <>
                        <Form.Item label="Name" name={[1, "topic_name"]}>
                          <HorizonDiv>
                            <Select
                              style={{ width: 300 }}
                              placeholder="Wheel Name"
                              options={wheelPositionItems.map((item) => ({
                                label: item,
                                value: item,
                              }))}
                              defaultValue={`front_left`}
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Radius" name={[1, "radius"]}>
                          <HorizonDiv>
                            <InputNumber step={0.001} defaultValue={0.001} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="X" name={[1, "poseX"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={-0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseX",
                                  1,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Y" name={[1, "poseY"]}>
                          {/* <Form.Item label="Y" name={[1, "pose", "y"]}> */}
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseY",
                                  1,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Yaw" name={[1, "poseYaw"]}>
                          <HorizonDiv>
                            <InputNumber step={1} defaultValue={0.0} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>
                      </>
                    )}
                  </Card>

                  <Card
                    style={{ width: "100%" }}
                    size="small"
                    onFocus={() => {
                      odometryModuleFocus("odometry", "wheel", 2);
                    }}
                    title={
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        wheel{2 + 1}
                        {collapsedModule[2] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse(2)}
                          />
                        ) : (
                          <UpOutlined onClick={() => toggleModuleCollapse(2)} />
                        )}
                      </span>
                    }
                    key={2}
                    extra={
                      <Popconfirm
                        title="삭제 하시겠습니까?"
                        okText="네"
                        cancelText="아니요"
                        onConfirm={() => remove(2)}
                      >
                        <CloseOutlined />
                      </Popconfirm>
                    }
                  >
                    {!collapsedModule[2] && (
                      <>
                        <Form.Item label="Name" name={[2, "topic_name"]}>
                          <HorizonDiv>
                            <Select
                              style={{ width: 300 }}
                              placeholder="Wheel Name"
                              options={wheelPositionItems.map((item) => ({
                                label: item,
                                value: item,
                              }))}
                              defaultValue={`rear_right`}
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Radius" name={[2, "radius"]}>
                          <HorizonDiv>
                            <InputNumber step={0.001} defaultValue={0.001} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="X" name={[2, "poseX"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseX",
                                  2,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Y" name={[2, "poseY"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={-0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseY",
                                  2,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Yaw" name={[2, "poseYaw"]}>
                          <HorizonDiv>
                            <InputNumber step={1} defaultValue={0.0} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>
                      </>
                    )}
                  </Card>

                  <Card
                    style={{ width: "100%" }}
                    size="small"
                    onFocus={() => {
                      odometryModuleFocus("odometry", "wheel", 3);
                    }}
                    title={
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        wheel{3 + 1}
                        {collapsedModule[3] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse(3)}
                          />
                        ) : (
                          <UpOutlined onClick={() => toggleModuleCollapse(3)} />
                        )}
                      </span>
                    }
                    key={3}
                    extra={
                      <Popconfirm
                        title="삭제 하시겠습니까?"
                        okText="네"
                        cancelText="아니요"
                        onConfirm={() => remove(3)}
                      >
                        <CloseOutlined />
                      </Popconfirm>
                    }
                  >
                    {!collapsedModule[3] && (
                      <>
                        <Form.Item label="Name" name={[3, "topic_name"]}>
                          <HorizonDiv>
                            <Select
                              style={{ width: 300 }}
                              placeholder="Wheel Name"
                              options={wheelPositionItems.map((item) => ({
                                label: item,
                                value: item,
                              }))}
                              defaultValue={`rear_left`}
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Radius" name={[3, "radius"]}>
                          <HorizonDiv>
                            <InputNumber step={0.001} defaultValue={0.001} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="X" name={[3, "poseX"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={-0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseX",
                                  3,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Y" name={[3, "poseY"]}>
                          <HorizonDiv>
                            <InputNumber
                              step={0.01}
                              defaultValue={-0.56}
                              onChange={(value: any) =>
                                handleInputNumberChange(
                                  "wheel",
                                  "poseY",
                                  3,
                                  value
                                )
                              }
                            />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>

                        <Form.Item label="Yaw" name={[3, "poseYaw"]}>
                          <HorizonDiv>
                            <InputNumber step={0.1} defaultValue={0.0} />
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
                            <Button size="small" style={{ marginLeft: "auto" }}>
                              초기화
                            </Button>
                          </HorizonDiv>
                        </Form.Item>
                      </>
                    )}
                  </Card>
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

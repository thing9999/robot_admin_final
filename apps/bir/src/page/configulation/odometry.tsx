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
import { MdHelp } from "react-icons/md";
import styled from "styled-components";
import { savedRobotStatus } from "../../reducer/configReducer";
import { to2Fix } from "../../utils/common";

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

export default function Odometry() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form_odom] = Form.useForm();

  // Form 초기 wheels 데이터
  const wheelsArray = [
    {
      frame_id: "middle_right",
      ip_address: "192.168.0.102",
      radius: 0.001,
      pose: {
        x: 0.0,
        y: 0.56,
        yaw: 0.0,
      },
      topic_name: "middle_right",
      type: "Differencial",
    },
    {
      frame_id: "middle_left",
      ip_address: "192.168.0.102",
      radius: 0.001,
      pose: {
        x: 0.0,
        y: -0.56,
        yaw: 0.0,
      },
      topic_name: "middle_left",
      type: "Differencial",
    },
  ];

  const initData = {
    type: "Differencial",
    distanceX: 0.002,
    distanceY: 0.002,
    wheelItems: wheelsArray.map((wheel) => ({
      type: wheel.type,
      topic_name: wheel.topic_name,
      radius: wheel.radius,
      frame_id: wheel.frame_id,
      ip_address: wheel.ip_address,
      poseX: wheel.pose.x,
      poseY: wheel.pose.y,
      poseYaw: wheel.pose.yaw,
    })),
  };

  // 초기 데이터 상태 관리
  const [wheelInfo, setWheelInfo] = useState(initData);

  // Form 초기값 설정
  useEffect(() => {
    form_odom.setFieldsValue(wheelInfo);
  }, [wheelInfo, form_odom]);

  const typeItems = ["Differencial", "Mecanum", "etc ..."];
  const wheelPositionItems = [
    "front_right",
    "front_left",
    "middle_right",
    "middle_left",
    "rear_right",
    "rear_left",
  ];

  // 각 카드의 열림/닫힘 상태 관리
  const [collapsedModule, setCollapsedModule] = useState<{
    [key: number]: boolean;
  }>({});

  // Form 항목 변경 시 실행되는 함수
  const handleFormChange = (changedValues: any, allValues: any) => {
    console.log("Form Changed - Changed Values:", changedValues);
    console.log("Form Changed - All Values:", allValues);

    // 상태 업데이트
    setWheelInfo((prev) => ({
      ...prev,
      ...allValues,
    }));

    // Redux에 로봇 데이터 업데이트
    const robotInfo = JSON.parse(JSON.stringify(robotData));
    robotInfo.sensors.wheels = allValues.wheelItems.map((item: any) => ({
      frame_id: item.frame_id,
      ip_address: item.ip_address,
      radius: item.radius,
      poseX: item.poseX,
      poseY: item.poseY,
      poseYaw: item.poseYaw,
      // pose: {
      //   x: item.poseX,
      //   y: item.poseY,
      //   yaw: item.poseYaw,
      // },
      topic_name: item.topic_name,
      type: item.type,
    }));

    dispatch(savedRobotStatus(robotInfo));

    console.log("allValues.wheelItems ::: ", allValues);
  };

  // InputNumber 값 변경 시 Form 상태 동기화
  const handleInputNumberChange = (
    fieldPath: (string | number)[],
    value: number | null
  ) => {
    const currentValues = form_odom.getFieldsValue();
    if (fieldPath.length === 1) {
      form_odom.setFieldsValue({
        [fieldPath[0]]: value,
      });
    } else if (fieldPath[0] === "wheelItems") {
      const index = fieldPath[1] as number;
      const fieldName = fieldPath[2] as string;
      const updatedWheelItems = [...(currentValues.wheelItems || [])];
      updatedWheelItems[index] = {
        ...updatedWheelItems[index],
        [fieldName]: value,
      };
      form_odom.setFieldsValue({
        wheelItems: updatedWheelItems,
      });
    }

    const allValues = form_odom.getFieldsValue();
    handleFormChange({ [fieldPath.join(".")]: value }, allValues);
  };

  useLayoutEffect(() => {
    // 최초 focus 정보를 store에 전달
    odometryModuleFocus("odometry", "wheel", 0);

    // 최초 화면에서 wheel 정보를 reducer에 전달
    const robotInfo = JSON.parse(JSON.stringify(robotData));
    const odomForm = form_odom.getFieldsValue();
    robotInfo.sensors.wheels = odomForm.wheelItems;
    dispatch(savedRobotStatus(robotInfo));
  }, []);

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

  // 새로운 wheel 항목의 초기값 정의
  const newWheelItem = {
    type: "Differencial",
    topic_name: wheelPositionItems[0],
    radius: 0.001,
    frame_id: "",
    ip_address: "192.168.0.100",
    poseX: 0.0,
    poseY: 0.0,
    poseYaw: 0.0,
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
          initialValues={initData}
          onValuesChange={handleFormChange}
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
                      defaultValue={wheelInfo.type}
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
                      value={wheelInfo.distanceX}
                      onChange={(value) =>
                        handleInputNumberChange(["distanceX"], value)
                      }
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
                      value={wheelInfo.distanceY}
                      onChange={(value) =>
                        handleInputNumberChange(["distanceY"], value)
                      }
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
                      messageApi.warning("추가될 예정 입니다");
                      // add(newWheelItem); // 초기값 제공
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
                    const wheelItem =
                      form_odom.getFieldValue(["wheelItems", field.name]) ||
                      newWheelItem; // 기본값 보장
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
                                  value={wheelItem.topic_name}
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
                                  value={wheelItem.radius}
                                  onChange={(value) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "radius"],
                                      value
                                    )
                                  }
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
                                <InputNumber
                                  step={0.01}
                                  value={to2Fix(wheelItem.poseX)}
                                  onChange={(value) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "poseX"],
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
                                <InputNumber
                                  step={0.01}
                                  value={wheelItem.poseY}
                                  onChange={(value) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "poseY"],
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
                                <InputNumber
                                  step={1}
                                  value={wheelItem.poseYaw}
                                  onChange={(value) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "poseYaw"],
                                      value
                                    )
                                  }
                                />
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

                            <Form.Item
                              label="Gear Rate"
                              name={[field.name, "gearRate"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.1}
                                  defaultValue={`1.5`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="모터에 결합되는 감속기 기어 비율 설정">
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
                              label="Motor Pole Pairs"
                              name={[field.name, "motorPolePairs"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`4`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="모터 좌석의 극 쌍수를 설정, 극수가 8인경우 4을 입력">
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
                              label="Torque Constant"
                              name={[field.name, "torqueConstant"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`150`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="토크 상수 설정. 0.15인 경우 150">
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
                              label="Encoder Count"
                              name={[field.name, "encoderCount"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`6000`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="1회전 시 엔코더 펄스 수 설정">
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
                              label="Wheel Diameter"
                              name={[field.name, "wheelDiameter"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`200`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="로봇 바퀴의 지름 설정">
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
                              label="정격전류"
                              name={[field.name, ".ampereTrip"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`100`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="모터 정격 전류 설정">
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
                              label="I2T Limit 전류"
                              name={[field.name, "i2TLimit"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`255`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="I2T Limit 계산을 위한 최대 입력 전류 입력">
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
                              label="최대 전류"
                              name={[field.name, "maximumCurrent"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`25`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="모터 최대 입력 전류 설정">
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
                              label="Hall Step"
                              name={[field.name, "hallStep"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`26451`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="홀센서 순서 설정">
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
                              label="Hall Sensor Offset"
                              name={[field.name, "hallSensorOffset"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`1023`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="홀센서 순서 오프셋 설정(360도 => 1023)">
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
                              label="P-Gain"
                              name={[field.name, "pGain"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.1}
                                  defaultValue={`3.5`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="PI 속도제어기 P-Gain">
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
                              label="I-Gain"
                              name={[field.name, "iGain"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.1}
                                  defaultValue={`0.5`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="PI 속도제어기 I-Gain">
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
                              label="IP Ratio"
                              name={[field.name, "iGain"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  defaultValue={`100`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="IP 제어기 비율 설정">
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
                              label="P-gain(D-axis)"
                              name={[field.name, "iGain"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.1}
                                  defaultValue={`3.5`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="D축 PI 전류 제어기 P-Gain">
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
                              label="I-gain(D-axis)"
                              name={[field.name, "iGain"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.1}
                                  defaultValue={`0.5`}
                                  // onChange={(value) =>
                                  //   handleInputNumberChange(
                                  //     ["wheelItems", field.name, "poseYaw"],
                                  //     value
                                  //   )
                                  // }
                                />
                                <Tooltip title="D축 PI 전류 제어기 P-Gain">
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

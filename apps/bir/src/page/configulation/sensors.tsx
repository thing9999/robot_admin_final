import React, { useEffect, useRef, useState } from "react";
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
  CloseOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  DownOutlined,
  UpOutlined,
} from "@ant-design/icons";
import type { InputRef } from "antd";
import { MdHelp } from "react-icons/md";
import styled from "styled-components";
// import robotData from "./data/robotData.json";
import robotData from "./data/robotData_Origin.json";
import { Sensors as SensorData, Lidar, Camera } from "./model/robotData";
import { to2Fix } from "../../utils/common";
import { savedRobotStatus } from "../../reducer/configReducer";
import { savedModuleStatus } from "../../reducer/moduleReducer";

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 20 },
};

const HorizonDiv = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  justify-content: space-between;
`;

let index = 0;

export default function Sensors() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form_sensor] = Form.useForm();
  const [items, setItems] = useState(["nanoScan3", "tim771s", "etc ..."]);
  const [name, setName] = useState("");
  const inputRef = useRef<InputRef>(null);

  const onFinish = (values: any) => {
    // console.log("Form values on finish:", values);
  };

  const [collapsedLidar, setCollapsedLidar] = useState<{
    [key: number]: boolean;
  }>({});

  const [collapsedCamera, setCollapsedCamera] = useState<{
    [key: number]: boolean;
  }>({});

  const onNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const addItem = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    setItems([...items, name || `New item ${index++}`]);
    setName("");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const toggleLidarCollapse = (fieldName: number) => {
    setCollapsedLidar((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));
  };

  const toggleCameraCollapse = (fieldName: number) => {
    setCollapsedCamera((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));
  };

  // 오리지널값
  const [originLidarList, setOriginLidarList] = useState<Lidar[]>([]);
  const [originCameraList, setOriginCameraList] = useState<Camera[]>([]);

  // 초기값
  const [lidarList, setLidarList] = useState<Lidar[]>([]);
  const [cameraList, setCameraList] = useState<Camera[]>([]);

  const onFormChange = () => {
    // console.log("sensors.onFormChange 실행");
    // console.log("Form values after setFieldsValue:", form.getFieldsValue());
    const robotInfo = JSON.parse(JSON.stringify(robotData));
    const robotForm = form_sensor.getFieldsValue();
    robotInfo.sensors.cameras = robotForm.cameraItems;
    robotInfo.sensors.lidars = robotForm.lidarItems;

    // setLidarList(robotForm.lidarItems || []);
    // setCameraList(robotForm.cameraItems || []);

    // console.log("onFormChange.robotInfo ::: ", robotInfo);

    // robot status 데이터를 store에 전달
    // console.log("onFormChange.robotInfo ::: ", robotInfo);
    dispatch(savedRobotStatus(robotInfo));
  };

  // InputNumber 값 변경 시 Form 상태 업데이트
  const handleInputNumberChange = (
    module: string,
    fieldName: string,
    index: number,
    value: number | null
  ) => {
    // console.log("handleInputNumberChange 실행");
    const fieldPath = ["lidarItems", index, fieldName]; // 예: ["lidarItems", 0, "poseX"]
    if (module === "lidar") {
      form_sensor.setFieldsValue({
        lidarItems: {
          [index]: {
            [fieldName]: value,
          },
        },
      });
    } else if (module === "camera") {
      form_sensor.setFieldsValue({
        cameraItems: {
          [index]: {
            [fieldName]: value,
          },
        },
      });
    }
    onFormChange(); // 수동 호출 (선택적)
  };

  const sensorModuleFocus = (tab: string, module: string, index: number) => {
    const focusInfo = {
      tab,
      module,
      index,
    };
    // robot status 데이터를 store에 전달
    dispatch(savedModuleStatus(focusInfo));
  };

  useEffect(() => {
    // const sensors = robotData.sensors as SensorData;
    const sensors: any = robotData.sensors;

    // "lidar"로 시작하는 키를 가진 리스트 추출
    const lidarsArray: Lidar[] = Object.keys(sensors)
      .filter((key) => key.startsWith("lidar"))
      .map((key) => sensors[key] as Lidar);
    // "camera"로 시작하는 키를 가진 리스트 추출
    const camerasArray: Camera[] = Object.keys(sensors)
      .filter((key) => key.startsWith("camera"))
      .map((key) => sensors[key] as Camera);

    // 오리지널값 세팅
    setOriginLidarList(lidarsArray);
    setOriginCameraList(camerasArray);

    // 초기값 세팅
    setLidarList(lidarsArray);
    setCameraList(camerasArray);

    // 최초 오픈시 모든 LiDAR 항목을 close
    const initialCollapsedLidar = lidarsArray.reduce((acc, _, index) => {
      if (index === 0) {
        acc[index] = false;
      } else {
        acc[index] = true;
      }
      return acc;
    }, {} as { [key: number]: boolean });
    setCollapsedLidar(initialCollapsedLidar);

    // 최초 오픈시 모든 Camera 항목을 close
    const initialCollapsedCamera = camerasArray.reduce((acc, _, index) => {
      if (lidarsArray.length > 0) {
        acc[index] = true;
      } else {
        if (index === 0) {
          acc[index] = false;
        } else {
          acc[index] = true;
        }
      }
      return acc;
    }, {} as { [key: number]: boolean });
    setCollapsedCamera(initialCollapsedCamera);

    // form 초기값 설정
    form_sensor.setFieldsValue({
      lidarItems: lidarsArray.map((lidar) => ({
        type: lidar.type,
        topic_name: lidar.topic_name,
        frame_id: lidar.frame_id,
        ip_address: lidar.ip_address,
        poseX: lidar.pose.x,
        poseY: lidar.pose.y,
        poseZ: lidar.pose.z,
        poseYaw: lidar.pose.yaw,
        posePitch: lidar.pose.pitch,
        poseRoll: lidar.pose.roll,
      })),
      cameraItems: camerasArray.map((camera) => ({
        camera_name: camera.camera_name,
        frame_id: camera.frame_id,
        serial_no: camera.serial_no,
        poseX: camera.pose.x,
        poseY: camera.pose.y,
        poseZ: camera.pose.z,
        poseYaw: camera.pose.yaw,
        posePitch: camera.pose.pitch,
        poseRoll: camera.pose.roll,
      })),
    });

    // 최초 데이터를 store에 전달
    onFormChange();

    // 최초 focus 정보를 store에 전달
    if (lidarsArray.length > 0) {
      dispatch(
        savedModuleStatus({ tab: "sensors", module: "lidar", index: 0 })
      );
    } else {
      if (camerasArray.length > 0) {
        dispatch(
          savedModuleStatus({ tab: "sensors", module: "camera", index: 0 })
        );
      }
    }
  }, []);

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> The used input and
          virtual output sensors.
        </div>
        <Form
          {...layout}
          form={form_sensor}
          name="sensor_form_complex"
          onFinish={onFinish}
          autoComplete="off"
          initialValues={{ lidarItems: [], cameraItems: [] }}
          // onChange={onFormChange}
          onValuesChange={(changedValues, allValues) => {
            onFormChange();
          }}
        >
          {/* LiDAR 섹션 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
            }}
          >
            <span style={{ color: "#FFF" }}>LiDARs </span>
            <Tooltip title="List of lidar sensors on the vehicle.">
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
              <Form.List name="lidarItems">
                {(_, { add }) => (
                  <PlusCircleTwoTone
                    style={{ fontSize: "20px" }}
                    onClick={() => {
                      if (_.length === 4) {
                        messageApi.warning(
                          "최대 4개의 LiDAR만 추가할 수 있습니다."
                        );
                        return;
                      }
                      add({
                        type: "",
                        topic_name: "",
                        frame_id: "",
                        ip_address: "",
                        poseX: 0,
                        poseY: 0,
                        poseZ: 0,
                        poseYaw: 0,
                        posePitch: 0,
                        poseRoll: 0,
                      });
                      setLidarList((prev) => [
                        ...prev,
                        {
                          type: "",
                          topic_name: "",
                          frame_id: "",
                          ip_address: "",
                          pose: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 },
                        },
                      ]);
                    }}
                  />
                )}
              </Form.List>
            </span>
          </div>

          <div>
            <Form.List name="lidarItems">
              {(fields, { add, remove }) => {
                return (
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
                          sensorModuleFocus("sensors", "lidar", index);
                        }}
                        title={
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            lidar{index + 1}
                            {collapsedLidar[field.name] ? (
                              <DownOutlined
                                onClick={() => toggleLidarCollapse(field.name)}
                              />
                            ) : (
                              <UpOutlined
                                onClick={() => toggleLidarCollapse(field.name)}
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
                        {!collapsedLidar[field.name] && (
                          <>
                            <Form.Item label="Type" name={[field.name, "type"]}>
                              <HorizonDiv>
                                <Select
                                  style={{ width: 300 }}
                                  placeholder="LiDAR Type"
                                  defaultValue={lidarList[index]?.type}
                                  options={items.map((item) => ({
                                    label: item,
                                    value: item,
                                  }))}
                                  onChange={(value) => {
                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          type: value,
                                        },
                                      },
                                    });
                                    onFormChange();
                                  }}
                                  // dropdownRender={(menu) => (
                                  //   <>
                                  //     {menu}
                                  //     <Divider style={{ margin: "8px 0" }} />
                                  //     <Space style={{ padding: "0 8px 4px" }}>
                                  //       <Input
                                  //         placeholder="Please enter item"
                                  //         ref={inputRef}
                                  //         value={name}
                                  //         onChange={onNameChange}
                                  //         onKeyDown={(e) => e.stopPropagation()}
                                  //       />
                                  //       <Button
                                  //         type="text"
                                  //         icon={<PlusOutlined />}
                                  //         onClick={addItem}
                                  //       >
                                  //         Add LiDAR Type
                                  //       </Button>
                                  //     </Space>
                                  //   </>
                                  // )}
                                />
                                <Tooltip title="LiDAR Type">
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
                              label="Topic Name"
                              name={[field.name, "topic_name"]}
                            >
                              <HorizonDiv>
                                <Input
                                  style={{ width: "300px" }}
                                  defaultValue={lidarList[index].topic_name}
                                />
                                <Tooltip title="LiDAR Topic Name">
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
                              label="Frame ID"
                              name={[field.name, "frame_id"]}
                            >
                              <HorizonDiv>
                                <Input
                                  style={{ width: "300px" }}
                                  defaultValue={lidarList[index].frame_id}
                                />
                                <Tooltip title="LiDAR Frame ID">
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
                              label="IP Address"
                              name={[field.name, "ip_address"]}
                            >
                              <HorizonDiv>
                                <Input
                                  style={{ width: "300px" }}
                                  defaultValue={lidarList[index].ip_address}
                                />
                                <Tooltip title="LiDAR IP Address">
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

                            <div style={{ paddingBottom: "10px" }}>
                              <Tag
                                icon={<MinusCircleOutlined />}
                                color="default"
                              >
                                Pose : Mounting pose of the sensor with respect
                                to vehicle center
                              </Tag>
                            </div>

                            <Form.Item label="X" name={[field.name, "poseX"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    lidarList[index]?.pose.x
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "lidar",
                                      "poseX",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="X-coordinate in meters">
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
                                  defaultValue={to2Fix(lidarList[index].pose.y)}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "lidar",
                                      "poseY",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Y-coordinate in meters">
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
                            <Form.Item label="Z" name={[field.name, "poseZ"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(lidarList[index].pose.z)}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "lidar",
                                      "poseZ",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Z-coordinate in meters">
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
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    lidarList[index].pose.yaw
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "lidar",
                                      "poseYaw",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Yaw angle in degrees">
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
                              label="Pitch"
                              name={[field.name, "posePitch"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    lidarList[index].pose.pitch
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "lidar",
                                      "posePitch",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Pitch angle in degrees">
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
                              label="Roll"
                              name={[field.name, "poseRoll"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    lidarList[index].pose.roll
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "lidar",
                                      "poseRoll",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Roll angle in degrees">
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
                  </div>
                );
              }}
            </Form.List>
          </div>

          {/* Camera 섹션 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
              marginTop: "16px",
            }}
          >
            <span style={{ color: "#FFF" }}>CAMERAs </span>
            <Tooltip title="List of camera sensors on the vehicle.">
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
              <Form.List name="cameraItems">
                {(_, { add }) => (
                  <PlusCircleTwoTone
                    style={{ fontSize: "20px" }}
                    onClick={() => {
                      if (_.length === 4) {
                        messageApi.warning(
                          "최대 4개의 Camera만 추가할 수 있습니다."
                        );
                        return;
                      }
                      add({
                        camera_name: "",
                        frame_id: "",
                        serial_no: "",
                        poseX: 0,
                        poseY: 0,
                        poseZ: 0,
                        poseYaw: 0,
                        posePitch: 0,
                        poseRoll: 0,
                      });
                      setCameraList((prev) => [
                        ...prev,
                        {
                          camera_name: "",
                          frame_id: "",
                          serial_no: "",
                          pose: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 },
                        },
                      ]);
                    }}
                  />
                )}
              </Form.List>
            </span>
          </div>

          <div>
            <Form.List name="cameraItems">
              {(fields, { add, remove }) => {
                return (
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
                          sensorModuleFocus("sensors", "camera", index);
                        }}
                        title={
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            camera{index + 1}
                            {collapsedCamera[field.name] ? (
                              <DownOutlined
                                onClick={() => toggleCameraCollapse(field.name)}
                              />
                            ) : (
                              <UpOutlined
                                onClick={() => toggleCameraCollapse(field.name)}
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
                        {!collapsedCamera[field.name] && (
                          <>
                            <Form.Item
                              label="Camera Name"
                              name={[field.name, "camera_name"]}
                            >
                              <HorizonDiv>
                                <Input
                                  style={{ width: "300px" }}
                                  defaultValue={cameraList[index].camera_name}
                                />
                                <Tooltip title="Camera Name">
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
                              label="Frame ID"
                              name={[field.name, "frame_id"]}
                            >
                              <HorizonDiv>
                                <Input
                                  style={{ width: "300px" }}
                                  defaultValue={cameraList[index].frame_id}
                                />
                                <Tooltip title="Frame ID">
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
                              label="Serial No."
                              name={[field.name, "serial_no"]}
                            >
                              <HorizonDiv>
                                <Input
                                  style={{ width: "300px" }}
                                  defaultValue={cameraList[index].serial_no}
                                />
                                <Tooltip title="Serial Number">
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

                            <div style={{ paddingBottom: "10px" }}>
                              <Tag
                                icon={<MinusCircleOutlined />}
                                color="default"
                              >
                                Pose : Mounting pose of the sensor with respect
                                to vehicle center
                              </Tag>
                            </div>

                            <Form.Item label="X" name={[field.name, "poseX"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.x
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "camera",
                                      "poseX",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="X-coordinate in meters">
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.y
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "camera",
                                      "poseY",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Y-coordinate in meters">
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
                            <Form.Item label="Z" name={[field.name, "poseZ"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.z
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "camera",
                                      "poseZ",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Z-coordinate in meters">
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
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.yaw
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "camera",
                                      "poseYaw",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Yaw angle in degrees">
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
                              label="Pitch"
                              name={[field.name, "posePitch"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.pitch
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "camera",
                                      "posePitch",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Pitch angle in degrees">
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
                              label="Roll"
                              name={[field.name, "poseRoll"]}
                            >
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.roll
                                  )}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      "camera",
                                      "poseRoll",
                                      field.name,
                                      value
                                    )
                                  }
                                />
                                <Tooltip title="Roll angle in degrees">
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
                  </div>
                );
              }}
            </Form.List>
          </div>
        </Form>
      </Space>
    </>
  );
}

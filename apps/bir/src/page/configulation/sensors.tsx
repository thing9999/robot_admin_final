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
import robotData from "./data/robotData.json";
import { Sensors as SensorData, Lidar, Camera } from "./model/robotData";
import { to2Fix } from "../../util/common";
import { CONFIG_INFO_SAVE } from "../../types/config";
import configReducer, { saveConfInfo } from "../../reducer/configReducer";

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 20 },
};

const onFinish = (values: any) => {
  console.log("Form values on finish:", values);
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
  const [form] = Form.useForm();
  const [items, setItems] = useState(["nanoScan3", "tim771s", "etc ..."]);
  const [name, setName] = useState("");
  const inputRef = useRef<InputRef>(null);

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

  const [lidarList, setLidarList] = useState<Lidar[]>([]);
  const [cameraList, setCameraList] = useState<Camera[]>([]);

  const onFormChange = () => {
    console.log("onFormChange ::: 실행");
    console.log("Form values after setFieldsValue:", form.getFieldsValue());
    const robotInfo = JSON.parse(JSON.stringify(robotData));
    const robotForm = form.getFieldsValue();
    robotInfo.sensors.cameras = robotForm.cameraItems;
    robotInfo.sensors.lidars = robotForm.lidarItems;

    console.log("onFormChange.robotInfo ::: ", robotInfo);
    dispatch(saveConfInfo(robotInfo));
  };

  useEffect(() => {
    const sensors = robotData.sensors as SensorData;
    const lidarsArray: Lidar[] = sensors.lidars;
    const camerasArray: Camera[] = sensors.cameras;
    setLidarList(lidarsArray);
    setCameraList(camerasArray);
    // form.setFieldsValue({ lidarItems: lidarsArray, cameraItems: camerasArray });

    // 초기값 설정
    form.setFieldsValue({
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

    // const sensors = robotData.sensors as SensorData;
    // const lidarsArray: Lidar[] = sensors.lidars;
    // const camerasArray: Camera[] = sensors.cameras;

    // const initializeForm = () => {
    //   // 기존 필드 초기화
    //   form.resetFields();

    //   // LiDAR 필드 추가
    //   lidarsArray.forEach(() => {
    //     form.getFieldValue("lidarItems").length < lidarsArray.length &&
    //       form.setFields([
    //         {
    //           name: "lidarItems",
    //           value: [...form.getFieldValue("lidarItems"), {}],
    //         },
    //       ]);
    //   });

    //   // Camera 필드 추가
    //   camerasArray.forEach(() => {
    //     form.getFieldValue("cameraItems").length < camerasArray.length &&
    //       form.setFields([
    //         {
    //           name: "cameraItems",
    //           value: [...form.getFieldValue("cameraItems"), {}],
    //         },
    //       ]);
    //   });

    //   // 값 설정
    //   form.setFieldsValue({
    //     lidarItems: lidarsArray.map((lidar) => ({
    //       type: lidar.type,
    //       topic_name: lidar.topic_name,
    //       frame_id: lidar.frame_id,
    //       ip_address: lidar.ip_address,
    //       poseX: lidar.pose.x,
    //       poseY: lidar.pose.y,
    //       poseZ: lidar.pose.z,
    //       poseYaw: lidar.pose.yaw,
    //       posePitch: lidar.pose.pitch,
    //       poseRoll: lidar.pose.roll,
    //     })),
    //     cameraItems: camerasArray.map((camera) => ({
    //       camera_name: camera.camera_name,
    //       frame_id: camera.frame_id,
    //       serial_no: camera.serial_no,
    //       poseX: camera.pose.x,
    //       poseY: camera.pose.y,
    //       poseZ: camera.pose.z,
    //       poseYaw: camera.pose.yaw,
    //       posePitch: camera.pose.pitch,
    //       poseRoll: camera.pose.roll,
    //     })),
    //   });

    //   setLidarList(lidarsArray);
    //   console.log("Form values after setFieldsValue:", form.getFieldsValue());
    // };

    // setTimeout(initializeForm, 0);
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
          form={form}
          name="dynamic_form_complex"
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
                    onClick={() => add()}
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
                        title={
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            lidar_{index + 1}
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
                                    form.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          type: value,
                                        },
                                      },
                                    });
                                    onFormChange();
                                  }}
                                  dropdownRender={(menu) => (
                                    <>
                                      {menu}
                                      <Divider style={{ margin: "8px 0" }} />
                                      <Space style={{ padding: "0 8px 4px" }}>
                                        <Input
                                          placeholder="Please enter item"
                                          ref={inputRef}
                                          value={name}
                                          onChange={onNameChange}
                                          onKeyDown={(e) => e.stopPropagation()}
                                        />
                                        <Button
                                          type="text"
                                          icon={<PlusOutlined />}
                                          onClick={addItem}
                                        >
                                          Add LiDAR Type
                                        </Button>
                                      </Space>
                                    </>
                                  )}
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
                                  defaultValue={to2Fix(lidarList[index].pose.x)}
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
                                  defaultValue={to2Fix(lidarList[index].pose.y)}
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
                                  defaultValue={to2Fix(lidarList[index].pose.z)}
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
                                  defaultValue={to2Fix(
                                    lidarList[index].pose.yaw
                                  )}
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
                                  defaultValue={to2Fix(
                                    lidarList[index].pose.pitch
                                  )}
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
                                  defaultValue={to2Fix(
                                    lidarList[index].pose.roll
                                  )}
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
                    onClick={() => add()}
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
                        title={
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            camera_{index + 1}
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.x
                                  )}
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.y
                                  )}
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.z
                                  )}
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.yaw
                                  )}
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.pitch
                                  )}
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
                                  defaultValue={to2Fix(
                                    cameraList[index].pose.roll
                                  )}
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

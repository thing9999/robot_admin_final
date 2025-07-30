import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  CheckOutlined,
  CloudDownloadOutlined,
} from "@ant-design/icons";
// import type { InputRef } from "antd";
import { MdHelp } from "react-icons/md";
import styled from "styled-components";
// import robotData from "./data/robotData.json";
import robotData from "./data/robotData_Origin.json";
// import { Sensors as SensorData, Lidar, Camera } from "./model/robotData";
import { to2Fix } from "../../utils/common";
import { savedRobotStatus } from "../../reducer/configReducer";
import { savedModuleStatus } from "../../reducer/moduleReducer";
import { readConfig, writeConfig, fileDownload } from "../../api/api";
import { LIDAR_TYPE_LIST } from "../../constants/configuration";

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

// sensors 생성 함수
const createSensors = (items: any) => {
  const sensors: any = {};

  // lidarItems 처리
  items.lidarItems?.forEach((lidar: any, index: any) => {
    sensors[`lidar${index + 1}`] = {
      type: lidar.type,
      topic_name: lidar.topic_name,
      frame_id: lidar.frame_id,
      ip_address: lidar.ip_address,
      pose: {
        x: lidar.poseX,
        y: lidar.poseY,
        z: lidar.poseZ,
        yaw: lidar.poseYaw,
        pitch: lidar.posePitch,
        roll: lidar.poseRoll,
      },
    };
  });

  // cameraItems 처리
  items.cameraItems?.forEach((camera: any, index: any) => {
    sensors[`camera${index + 1}`] = {
      camera_name: camera.camera_name,
      frame_id: camera.frame_id,
      serial_no: camera.serial_no,
      pose: {
        x: camera.poseX,
        y: camera.poseY,
        z: camera.poseZ,
        yaw: camera.poseYaw,
        pitch: camera.posePitch,
        roll: camera.poseRoll,
      },
    };
  });

  return sensors;
};

export default function Sensors() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form_sensor] = Form.useForm();

  const [collapsedLidar, setCollapsedLidar] = useState<{
    [key: number]: boolean;
  }>({});

  const [collapsedCamera, setCollapsedCamera] = useState<{
    [key: number]: boolean;
  }>({});

  const toggleLidarCollapse = (fieldName: number) => {
    setCollapsedLidar((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));
  };

  const toggleCameraCollapse = (fieldName: number) => {
    setCollapsedCamera((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));
  };

  // 원본 default_device 값
  const [defaultDevice, setDefaultDevice] = useState<any>({});

  // focus 데이터
  const [currentFocus, setCurrentFocus] = useState<any>({});

  // 폼 데이터
  const [lidarList, setLidarList] = useState<any[]>([]);
  const [cameraList, setCameraList] = useState<any[]>([]);

  // yaml 파일명
  const YAML_NAME = "default_device.yaml";

  // 초기값
  const initData = {
    lidar: {
      type: "nanoScan3",
      topic_name: "topicName",
      frame_id: "frameId",
      ip_address: "0.0.0.0",
      poseX: 0.0,
      poseY: 0.0,
      poseZ: 0.0,
      poseYaw: 0.0,
      posePitch: 0.0,
      poseRoll: 0.0,
    },
    camera: {
      camera_name: "camera",
      frame_id: "camera",
      serial_no: "",
      poseX: 0.0,
      poseY: 0.0,
      poseZ: 0.0,
      poseYaw: 0.0,
      posePitch: 0.0,
      poseRoll: 0.0,
    },
  };

  const onFormChange = () => {
    const robotForm = form_sensor.getFieldsValue();
    const sensors = createSensors(robotForm);

    // 상태 업데이트
    setDefaultDevice((prev: any) => {
      // 이전 sensors와 비교 (선택적)
      if (JSON.stringify(prev.sensors) === JSON.stringify(sensors)) {
        return prev;
      }
      return { ...prev, sensors };
    });
  };

  const onFinish = (items: any) => {
    const sensors = createSensors(items);

    // 상태 업데이트 및 saveConfig 호출
    setDefaultDevice((prev: any) => {
      const updatedDevice = { ...prev, sensors };
      saveConfig(updatedDevice);
      return updatedDevice;
    });
  };

  // yaml 저장
  const saveConfig = async (jsonData: any) => {
    try {
      const response = await writeConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME,
        jsonData
      );

      if (response.success) {
        messageApi.success(response.message);
      } else {
        messageApi.warning(response.message);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    }
  };

  // yaml 다운로드
  const downloadConfig = async () => {
    try {
      const response = await fileDownload(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    }
  };

  // InputNumber 값 변경 시 Form 상태 업데이트
  const handleInputNumberChange = (
    module: string,
    fieldName: string,
    index: number,
    value: number | null
  ) => {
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

  // 해당 모듈 영역에 포커스가 가면
  const sensorModuleFocus = (tab: string, module: string, index: number) => {
    const focusInfo = { tab, module, index };
    setCurrentFocus(focusInfo);
    dispatch(savedModuleStatus(focusInfo));
  };

  const readConfigLn = async () => {
    try {
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );

      if (response.success) {
        // const newDefaultDevice = { ...response.data };
        setDefaultDevice(response.data);
        const sensors = response.data.sensors;

        // LiDAR와 Camera 데이터 추출
        const lidarsArray: any[] = Object.keys(sensors)
          .filter((key) => key.startsWith("lidar"))
          .map((key) => sensors[key]);

        const camerasArray: any[] = Object.keys(sensors)
          .filter((key) => key.startsWith("camera"))
          .map((key) => sensors[key]);

        // Form 필드 구조에 맞게 변환
        const formattedLidarItems = lidarsArray.map((lidar) => ({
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
        }));

        const formattedCameraItems = camerasArray.map((camera) => ({
          camera_name: camera.camera_name,
          frame_id: camera.frame_id,
          serial_no: camera.serial_no,
          poseX: camera.pose.x,
          poseY: camera.pose.y,
          poseZ: camera.pose.z,
          poseYaw: camera.pose.yaw,
          posePitch: camera.pose.pitch,
          poseRoll: camera.pose.roll,
        }));

        // Form 초기값 설정
        form_sensor.setFieldsValue({
          lidarItems: formattedLidarItems,
          cameraItems: formattedCameraItems,
        });

        setLidarList(
          formattedLidarItems.map((lidar) => ({
            type: lidar.type,
            topic_name: lidar.topic_name,
            frame_id: lidar.frame_id,
            ip_address: lidar.ip_address,
            pose: {
              x: lidar.poseX,
              y: lidar.poseY,
              z: lidar.poseZ,
              yaw: lidar.poseYaw,
              pitch: lidar.posePitch,
              roll: lidar.poseRoll,
            },
          }))
        );

        setCameraList(
          formattedCameraItems.map((camera) => ({
            camera_name: camera.camera_name,
            frame_id: camera.frame_id,
            serial_no: camera.serial_no,
            pose: {
              x: camera.poseX,
              y: camera.poseY,
              z: camera.poseZ,
              yaw: camera.poseYaw,
              pitch: camera.posePitch,
              roll: camera.poseRoll,
            },
          }))
        );

        // 초기 접힘 상태 설정
        // const initialCollapsedLidar = lidarsArray.reduce((acc, _, index) => {
        //   acc[index] = index !== 0; // 첫 번째 LiDAR만 열림
        //   return acc;
        // }, {});
        // setCollapsedLidar(initialCollapsedLidar);

        // const initialCollapsedCamera = camerasArray.reduce((acc, _, index) => {
        //   acc[index] = lidarsArray.length > 0 || index !== 0; // LiDAR가 있거나 첫 번째 Camera가 아니면 닫힘
        //   return acc;
        // }, {});
        // setCollapsedCamera(initialCollapsedCamera);

        // 초기 포커스 설정
        if (lidarsArray.length > 0) {
          dispatch(
            savedModuleStatus({ tab: "sensors", module: "lidar", index: 0 })
          );
        } else if (camerasArray.length > 0) {
          dispatch(
            savedModuleStatus({ tab: "sensors", module: "camera", index: 0 })
          );
        }
      } else {
        messageApi.warning(response.message);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    } finally {
      // setLoading(false); // API 호출 완료 후 로딩 종료
    }
  };

  useLayoutEffect(() => {
    readConfigLn();
  }, []);

  useEffect(() => {
    dispatch(savedRobotStatus(defaultDevice));

    // currentFocus.module을 기준으로 디스패치
    if (currentFocus.module === "lidar" && lidarList.length > 0) {
      dispatch(
        savedModuleStatus({
          tab: "sensors",
          module: "lidar",
          index: currentFocus.index || 0,
        })
      );
    } else if (currentFocus.module === "camera" && cameraList.length > 0) {
      dispatch(
        savedModuleStatus({
          tab: "sensors",
          module: "camera",
          index: currentFocus.index || 0,
        })
      );
    }
  }, [defaultDevice, dispatch, currentFocus, lidarList, cameraList]);

  return (
    <>
      {contextHolder}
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
        <Space direction="vertical" size="middle" style={{ display: "flex" }}>
          <Space
            direction="horizontal"
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
              <InfoCircleTwoTone twoToneColor="#ed2432" /> The used input and
              virtual output sensors.
            </div>
            <div>
              <Popconfirm
                title="적용 하시겠습니까?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => form_sensor.submit()} // Popconfirm 확인 시 폼 제출
              >
                <Button
                  icon={<CheckOutlined />}
                  type="primary"
                  size="middle"
                  style={{
                    width: "110px",
                    marginRight: "10px",
                  }}
                >
                  APPLY
                </Button>
              </Popconfirm>
              <Popconfirm
                title="다운로드 하시겠습니까?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => downloadConfig()}
              >
                <Button
                  icon={<CloudDownloadOutlined />}
                  type="primary"
                  size="middle"
                  style={{ width: "110px" }}
                >
                  Download
                </Button>
              </Popconfirm>
            </div>
          </Space>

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
                        type: initData.lidar.type,
                        topic_name: initData.lidar.topic_name,
                        frame_id: initData.lidar.frame_id,
                        ip_address: initData.lidar.ip_address,
                        poseX: initData.lidar.poseX,
                        poseY: initData.lidar.poseY,
                        poseZ: initData.lidar.poseZ,
                        poseYaw: initData.lidar.poseYaw,
                        posePitch: initData.lidar.posePitch,
                        poseRoll: initData.lidar.poseRoll,
                      });
                      setLidarList((prev) => [
                        ...prev,
                        {
                          // 기본 데이터 세팅
                          type: initData.lidar.type,
                          topic_name: initData.lidar.topic_name,
                          frame_id: initData.lidar.frame_id,
                          ip_address: initData.lidar.ip_address,
                          pose: {
                            x: initData.lidar.poseX,
                            y: initData.lidar.poseY,
                            z: initData.lidar.poseZ,
                            yaw: initData.lidar.poseYaw,
                            pitch: initData.lidar.posePitch,
                            roll: initData.lidar.poseRoll,
                          },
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
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                  }}
                                >
                                  <Select
                                    style={{ width: 300 }}
                                    placeholder="LiDAR Type"
                                    defaultValue={lidarList[index].type}
                                    options={LIDAR_TYPE_LIST.map((item) => ({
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
                                </div>
                                {/* <Button
                                  size="small"
                                  style={{ marginLeft: "auto" }}
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "type"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          type: lidarList[index].type,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
                                >
                                  초기화
                                </Button> */}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "topic_name"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          topic_name:
                                            lidarList[index].topic_name ||
                                            initData.lidar.topic_name, // "topicName"으로 설정
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "frame_id"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          frame_id:
                                            lidarList[index].frame_id ||
                                            initData.lidar.frame_id,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "ip_address"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          ip_address:
                                            lidarList[index].ip_address ||
                                            initData.lidar.ip_address,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "poseX"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          poseX: to2Fix(
                                            lidarList[index]?.pose.x ||
                                              initData.lidar.poseX
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    lidarList[index]?.pose.y
                                  )}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "poseY"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          poseY: to2Fix(
                                            lidarList[index]?.pose.y ||
                                              initData.lidar.poseY
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    lidarList[index]?.pose.y
                                  )}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "poseZ"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          poseZ: to2Fix(
                                            lidarList[index]?.pose.z ||
                                              initData.lidar.poseZ
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    lidarList[index]?.pose.yaw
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "poseYaw"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          poseYaw: to2Fix(
                                            lidarList[index]?.pose.yaw ||
                                              initData.lidar.poseYaw
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    lidarList[index]?.pose.pitch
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "posePitch"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          posePitch: to2Fix(
                                            lidarList[index]?.pose.pitch ||
                                              initData.lidar.posePitch
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    lidarList[index]?.pose.roll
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["lidarItems", field.name, "poseRoll"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      lidarItems: {
                                        [field.name]: {
                                          poseRoll: to2Fix(
                                            lidarList[index]?.pose.roll ||
                                              initData.lidar.poseRoll
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                        camera_name: initData.camera.camera_name,
                        frame_id: initData.camera.frame_id,
                        serial_no: initData.camera.serial_no,
                        poseX: initData.camera.poseX,
                        poseY: initData.camera.poseY,
                        poseYaw: initData.camera.poseYaw,
                        posePitch: initData.camera.posePitch,
                        poseRoll: initData.camera.poseRoll,
                      });
                      setCameraList((prev) => [
                        ...prev,
                        {
                          camera_name: initData.camera.camera_name,
                          frame_id: initData.camera.frame_id,
                          serial_no: initData.camera.serial_no,
                          pose: {
                            x: initData.camera.poseX,
                            y: initData.camera.poseY,
                            z: initData.camera.poseZ,
                            yaw: initData.camera.poseYaw,
                            pitch: initData.camera.posePitch,
                            roll: initData.camera.poseRoll,
                          },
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      [
                                        "cameraItems",
                                        field.name,
                                        "camera_name",
                                      ],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          camera_name:
                                            cameraList[index].camera_name ||
                                            initData.camera.camera_name,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "frame_id"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          frame_id:
                                            cameraList[index].frame_id ||
                                            initData.camera.frame_id,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "serial_no"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          serial_no:
                                            cameraList[index].serial_no ||
                                            initData.camera.serial_no,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    cameraList[index]?.pose.x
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "poseX"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          poseX:
                                            to2Fix(cameraList[index]?.pose.x) ||
                                            initData.camera.poseX,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    cameraList[index]?.pose.y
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "poseY"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          poseY:
                                            to2Fix(cameraList[index]?.pose.y) ||
                                            initData.camera.poseY,
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    cameraList[index]?.pose.z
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "poseZ"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          poseZ: to2Fix(
                                            cameraList[index]?.pose.z ||
                                              initData.camera.poseZ
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    cameraList[index]?.pose.yaw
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "poseYaw"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          poseYaw: to2Fix(
                                            cameraList[index]?.pose.yaw ||
                                              initData.camera.poseYaw
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    cameraList[index]?.pose.pitch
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "posePitch"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          posePitch: to2Fix(
                                            cameraList[index]?.pose.pitch ||
                                              initData.camera.posePitch
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
                                    cameraList[index]?.pose.roll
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
                                  onClick={() => {
                                    // 특정 필드 초기화
                                    form_sensor.resetFields([
                                      ["cameraItems", field.name, "poseRoll"],
                                    ]);

                                    form_sensor.setFieldsValue({
                                      cameraItems: {
                                        [field.name]: {
                                          poseRoll: to2Fix(
                                            cameraList[index]?.pose.roll ||
                                              initData.camera.poseRoll
                                          ),
                                        },
                                      },
                                    });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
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
        </Space>
      </Form>
    </>
  );
}

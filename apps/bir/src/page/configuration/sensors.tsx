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

  // Lidar Type Select List
  const items = ["nanoScan3", "tim771s"];

  // yaml 파일명
  const YAML_NAME = "default_device.yaml";

  // 초기값
  const initSensors = {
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

  // 폼 데이터
  const [lidarList, setLidarList] = useState<any[]>([]);
  const [cameraList, setCameraList] = useState<any[]>([]);

  const onFormChange = (updatedDefaultDevice = defaultDevice) => {
    console.log("onFormChange :::::: 실행");
    console.log("default_device :::::::::::: ", updatedDefaultDevice);
    // const robotInfo = JSON.parse(JSON.stringify(robotData));
    // const robotForm = form_sensor.getFieldsValue();
    // robotInfo.sensors.cameras = robotForm.cameraItems;
    // robotInfo.sensors.lidars = robotForm.lidarItems;

    dispatch(savedRobotStatus(updatedDefaultDevice));
  };

  const onFinish = (items: any) => {
    const wDefaultDevice: any = { ...defaultDevice };
    const sensors: any = {};

    // lidarItems 처리
    items.lidarItems.forEach((lidar: any, index: number) => {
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
    items.cameraItems.forEach((camera: any, index: number) => {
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

    wDefaultDevice.sensors = sensors;

    // 저장 프로세스 시작
    saveConfig(wDefaultDevice);
  };

  // yaml 저장
  const saveConfig = async (jsonData: Object) => {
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

  // 해당 모듈 영역에 포커스가 가면
  const sensorModuleFocus = (tab: string, module: string, index: number) => {
    const focusInfo = {
      tab,
      module,
      index,
    };
    // robot status 데이터를 store에 전달
    dispatch(savedModuleStatus(focusInfo));
  };

  // defaultDevice config 상태 변경 시 처리
  // useEffect(() => {
  //   console.log("defaultDevice 업데이트됨: ", defaultDevice);
  //   // dispatch(savedRobotStatus(defaultDevice as any));
  // }, [defaultDevice]);

  const readConfigLn = async () => {
    try {
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );

      if (response.success) {
        const newDefaultDevice = { ...response.data };
        setDefaultDevice(newDefaultDevice);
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

        return newDefaultDevice; // response.data 반환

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
        // if (lidarsArray.length > 0) {
        //   dispatch(savedModuleStatus({ tab: "sensors", module: "lidar", index: 0 }));
        // } else if (camerasArray.length > 0) {
        //   dispatch(savedModuleStatus({ tab: "sensors", module: "camera", index: 0 }));
        // }

        // TODO: 기존값 세팅
      } else {
        // console.log("response @@@ ::::::::::::::::::::::: ", response);/
        // TODO: 초기값 세팅
        // TODO: default_device.yaml 이 없는 경우도 있는지 (예를 들어 초기 세팅)
        // TODO: 없을 경우 복잡하다. 처음 세팅해야 한다.
        // messageApi.warning("파일을 찾을 수 없습니다.");
        // 파일이 없을 경우(초기세팅)
        messageApi.warning(response.message);
      }

      // TODO:
      // setListData(response.fileList);
    } catch (error) {
      console.error("Error fetching logs:", error);
      alert(error);
    } finally {
      // setLoading(false); // API 호출 완료 후 로딩 종료
    }
  };

  // useEffect(() => {
  //   console.log("여기 실행");
  // }, [form_sensor]);

  useLayoutEffect(() => {
    // api 호출
    readConfigLn().then((newDefaultDevice: any) => {
      console.log("newDefaultDevice :::::::::: ", newDefaultDevice);
      // readConfigLn 완료 후 onFormChange 호출
      if (newDefaultDevice) {
        onFormChange(newDefaultDevice); // 최신 데이터를 전달
      }
    });

    // 최초 focus 정보를 store에 전달
    // if (lidarList.length > 0) {
    //   dispatch(
    //     savedModuleStatus({ tab: "sensors", module: "lidar", index: 0 })
    //   );
    // } else {
    //   if (cameraList.length > 0) {
    //     dispatch(
    //       savedModuleStatus({ tab: "sensors", module: "camera", index: 0 })
    //     );
    //   }
    // }
  }, []);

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
                        type: initSensors.lidar.type,
                        topic_name: initSensors.lidar.topic_name,
                        frame_id: initSensors.lidar.frame_id,
                        ip_address: initSensors.lidar.ip_address,
                        poseX: initSensors.lidar.poseX,
                        poseY: initSensors.lidar.poseY,
                        poseZ: initSensors.lidar.poseZ,
                        poseYaw: initSensors.lidar.poseYaw,
                        posePitch: initSensors.lidar.posePitch,
                        poseRoll: initSensors.lidar.poseRoll,
                      });
                      setLidarList((prev) => [
                        ...prev,
                        {
                          // 기본 데이터 세팅
                          type: initSensors.lidar.type,
                          topic_name: initSensors.lidar.topic_name,
                          frame_id: initSensors.lidar.frame_id,
                          ip_address: initSensors.lidar.ip_address,
                          pose: {
                            x: initSensors.lidar.poseX,
                            y: initSensors.lidar.poseY,
                            z: initSensors.lidar.poseZ,
                            yaw: initSensors.lidar.poseYaw,
                            pitch: initSensors.lidar.posePitch,
                            roll: initSensors.lidar.poseRoll,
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
                                <Select
                                  style={{ width: 300 }}
                                  placeholder="LiDAR Type"
                                  defaultValue={lidarList[index].type}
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
                        camera_name: initSensors.camera.camera_name,
                        frame_id: initSensors.camera.frame_id,
                        serial_no: initSensors.camera.serial_no,
                        pose: {
                          x: initSensors.camera.poseX,
                          y: initSensors.camera.poseY,
                          z: initSensors.camera.poseZ,
                          yaw: initSensors.camera.poseYaw,
                          pitch: initSensors.camera.posePitch,
                          roll: initSensors.camera.poseRoll,
                        },
                      });
                      setCameraList((prev) => [
                        ...prev,
                        {
                          camera_name: initSensors.camera.camera_name,
                          frame_id: initSensors.camera.frame_id,
                          serial_no: initSensors.camera.serial_no,
                          pose: {
                            x: initSensors.camera.poseX,
                            y: initSensors.camera.poseY,
                            z: initSensors.camera.poseZ,
                            yaw: initSensors.camera.poseYaw,
                            pitch: initSensors.camera.posePitch,
                            roll: initSensors.camera.poseRoll,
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

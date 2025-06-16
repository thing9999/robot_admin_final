import React, { useState, useEffect, useLayoutEffect } from "react";
import { useDispatch } from "react-redux";
import {
  Space,
  Card,
  message,
  Tooltip,
  Form,
  Button,
  InputNumber,
  Select,
  Popconfirm,
  Spin,
} from "antd";
import {
  InfoCircleTwoTone,
  PlusCircleTwoTone,
  DownOutlined,
  UpOutlined,
  CloseOutlined,
  CheckOutlined,
  CloudDownloadOutlined,
} from "@ant-design/icons";
import { savedOdomStatus } from "../../reducer/odomReducer";
import { savedModuleStatus } from "../../reducer/moduleReducer";
import robotData from "./data/robotData_Origin.json";
import { MdHelp } from "react-icons/md";
import styled from "styled-components";
import { to2Fix } from "../../utils/common";
import {
  ODOM_WHEEL_TYPE_LIST,
  ODOM_WHEEL_NAME_LIST,
} from "../../constants/configuration";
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

export default function Odometry() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form_odom] = Form.useForm();

  // 각 카드의 열림/닫힘 상태 관리
  const [collapsedModule, setCollapsedModule] = useState<{
    [key: number]: boolean;
  }>({});

  // wheelInfo
  const [wheelInfo, setWheelInfo] = useState<any>({});

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(true);

  // yaml 파일명
  const YAML_NAME = "motor.yaml";

  // focus 데이터
  const [currentFocus, setCurrentFocus] = useState<any>({});

  // 초기값
  const initData = {
    wheelType: "Differencial",
    wheelDistanceX: 0.518,
    wheelDistanceY: 0.0,
    gearRate: 1.5,
    numOfPolePairs: 4,
    TorqueConstant: 150,
    EncoderCount: 6000,
    RobotWheelRadiusM: 0.127,
    RobotBetweenWheelDistM: 0.5054,
    RatedCurrent: 100,
    MaxCurrent: 255,
    MaxCurrentLimit: 25,
    HallStep: 26451,
    HallStepOffset: 1023,
    VelPidGainP: 3.5,
    VelPidGainI: 0.5,
    RatioOfPiToIp: 100,
    CurrentCtrlDKp: 3.5,
    CurrentCtrlDKi: 0.5,
    wheel: {
      name: "middle_right",
      radius: 0.001,
      x: 0.0,
      y: 0.56,
      yaw: 0,
    },
  };

  // sensors 생성 함수
  const createWheel = (items: any) => {
    const wheels: any = {};

    // lidarItems 처리
    items.wheelItems?.forEach((wheel: any, index: any) => {
      wheels[`WHEEL${index + 1}`] = {
        name: wheel.name,
        radius: wheel.radius,
        X: wheel.X,
        Y: wheel.Y,
        Yaw: wheel.Yaw,
      };
    });

    return wheels;
  };

  const onFinish = (items: any) => {
    console.log("Form submitted:", items);
    const wheels = createWheel(items);

    setWheelInfo((prev: any) => {
      const updatedWheel = {
        ...prev,
        ...wheels,
      };
      console.log("updatedWheel : ", updatedWheel);
      saveConfig(updatedWheel); // 필요 시 활성화
      return updatedWheel;
    });
  };

  // yaml 저장
  const saveConfig = async (jsonData: any) => {
    try {
      const newData = { ...jsonData };
      delete newData.wheelItems;
      console.log("data ::::::::::::::: ", newData);
      const data = { "/**": { ros__parameters: newData } };

      const response = await writeConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME,
        data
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

  // 해당 모듈 영역에 포커스가 가면
  const wheelModuleFocus = (tab: string, module: string, index: number) => {
    const focusInfo = { tab, module, index };
    console.log("sensorModuleFocus :::::::::::: ", focusInfo); // 디버깅
    setCurrentFocus(focusInfo);
    dispatch(savedModuleStatus(focusInfo));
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

    // const allValues = form_odom.getFieldsValue();
    onFormChange();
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

  // Form 항목 변경 시 실행되는 함수
  const onFormChange = () => {
    console.log("vehicle.onFormChange 실행", form_odom.getFieldsValue());
    setWheelInfo(form_odom.getFieldsValue());
  };

  const readConfigLn = async () => {
    setIsLoading(true);
    try {
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );

      if (response.success) {
        const data = response.data["/**"]?.ros__parameters;

        // "WHEEL" 뒤에 숫자가 오는 키만 추출
        const wheelArray = Object.keys(data)
          .filter((key) => /^WHEEL\d+$/.test(key))
          .map((key) => ({
            name: data[key].name,
            radius: data[key].radius,
            X: data[key].X,
            Y: data[key].Y,
            Yaw: data[key].Yaw,
          }));

        // Form 값 매핑
        const formValues = {
          WHEEL_TYPE: data.WHEEL_TYPE,
          wheelItems: wheelArray,
          WHEEL_DISTANCE_X: data.WHEEL_DISTANCE_X,
          WHEEL_DISTANCE_Y: data.WHEEL_DISTANCE_Y,
          GEAR_RATE: data.GEAR_RATE,
          NUM_OF_POLE_PAIRS: data.NUM_OF_POLE_PAIRS,
          TORQUE_CONSTANT: data.TORQUE_CONSTANT,
          ENCODER_COUNT: data.ENCODER_COUNT,
          ROBOT_WHEEL_RADIUS_M: data.ROBOT_WHEEL_RADIUS_M,
          ROBOT_BETWEEN_WHEEL_DIST_M: data.ROBOT_BETWEEN_WHEEL_DIST_M,
          RATED_CURRENT: data.RATED_CURRENT,
          MAX_CURRENT: data.MAX_CURRENT,
          MAX_CURRENT_LIMIT: data.MAX_CURRENT_LIMIT,
          HALLSTEP: data.HALLSTEP,
          HALLSTEP_OFFSET: data.HALLSTEP_OFFSET,
          VEL_PID_GAIN_P: data.VEL_PID_GAIN_P,
          VEL_PID_GAIN_I: data.VEL_PID_GAIN_I,
          RATIO_OF_PI_TO_IP: data.RATIO_OF_PI_TO_IP,
          CURRENT_CTRL_D_KP: data.CURRENT_CTRL_D_KP,
          CURRENT_CTRL_D_KI: data.CURRENT_CTRL_D_KI,
        };

        form_odom.setFieldsValue(formValues);
        setWheelInfo(formValues);
        // messageApi.success("Config loaded successfully");
      } else {
        messageApi.warning(response.message);
      }
    } catch (error: any) {
      console.error("Error fetching logs:", error);
      messageApi.error("Failed to fetch config: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useLayoutEffect(() => {
    // 최초 focus 정보를 store에 전달
    odometryModuleFocus("odometry", "wheel", 0);
    readConfigLn();
  }, []);

  useEffect(() => {
    console.log("여기가 실행되어야 한다 :::: ", wheelInfo);
    dispatch(savedOdomStatus(wheelInfo));
  }, [wheelInfo, dispatch]);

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

  console.log("ODOM_WHEEL_TYPE_LIST:", ODOM_WHEEL_TYPE_LIST); // 디버깅

  return (
    <>
      {contextHolder}

      {isLoading ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            // backgroundColor: "rgba(255, 255, 255, 0.7)", // 반투명 배경
            zIndex: 10, // 리스트 위에 표시
          }}
        >
          <Spin />
        </div>
      ) : (
        <Form
          {...layout}
          form={form_odom}
          name="odometry_form_complex"
          onFinish={onFinish}
          onValuesChange={onFormChange}
          autoComplete="off"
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
                <InfoCircleTwoTone twoToneColor="#ed2432" /> 로봇 바퀴 및
                odometry 정보에 대한 설정
              </div>

              <div>
                <Popconfirm
                  title="적용 하시겠습니까?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => form_odom.submit()} // Popconfirm 확인 시 폼 제출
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
            {/* Wheel Info 폼 제목 */}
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
            {/* Wheel Info 폼 */}
            <div>
              <div
                style={{
                  display: "flex",
                  rowGap: 16,
                  flexDirection: "column",
                }}
              >
                <Card style={{ width: "100%" }} size="small">
                  <Form.Item label="Type" name="WHEEL_TYPE">
                    <HorizonDiv>
                      <Select
                        style={{ width: 300 }}
                        placeholder="Wheel Type"
                        options={ODOM_WHEEL_TYPE_LIST.map((item) => ({
                          label: item,
                          value: item,
                        }))}
                        defaultValue={wheelInfo.WHEEL_TYPE}
                        onChange={(value) => {
                          console.log("value :::: ", value);
                          form_odom.setFieldsValue({ WHEEL_TYPE: value });
                          onFormChange();
                        }}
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
                  <Form.Item label="Distance X" name="WHEEL_DISTANCE_X">
                    <HorizonDiv>
                      <InputNumber
                        step={0.001}
                        onChange={(value: any) =>
                          handleInputNumberChange(["WHEEL_DISTANCE_X"], value)
                        }
                        defaultValue={wheelInfo.WHEEL_DISTANCE_X}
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
                  <Form.Item label="Distance Y" name="WHEEL_DISTANCE_Y">
                    <HorizonDiv>
                      <InputNumber
                        step={0.001}
                        onChange={(value: any) =>
                          handleInputNumberChange(["WHEEL_DISTANCE_Y"], value)
                        }
                        defaultValue={wheelInfo.WHEEL_DISTANCE_Y}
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
            {/* Tunning Parameter 폼 제목 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
                marginTop: "16px",
              }}
            >
              <span style={{ color: "#FFF" }}>Tunning Parameter </span>
              <Tooltip title="Tunning Parameter Information">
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
            {/* Tunning Parameter 폼 */}
            <div>
              <div
                style={{
                  display: "flex",
                  rowGap: 16,
                  flexDirection: "column",
                }}
              >
                <Card style={{ width: "100%" }} size="small">
                  <Form.Item label="Gear Rate" name="GEAR_RATE">
                    <HorizonDiv>
                      <InputNumber
                        step={0.1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["GEAR_RATE"], value)
                        }
                        defaultValue={wheelInfo.GEAR_RATE}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Motor Pole Pairs" name="NUM_OF_POLE_PAIRS">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["NUM_OF_POLE_PAIRS"], value)
                        }
                        defaultValue={wheelInfo.NUM_OF_POLE_PAIRS}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Torque Constant" name="TORQUE_CONSTANT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["TORQUE_CONSTANT"], value)
                        }
                        defaultValue={wheelInfo.TORQUE_CONSTANT}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Encoder Count" name="ENCODER_COUNT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["ENCODER_COUNT"], value)
                        }
                        defaultValue={wheelInfo.ENCODER_COUNT}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Wheel Radius" name="ROBOT_WHEEL_RADIUS_M">
                    <HorizonDiv>
                      <InputNumber
                        step={0.001}
                        onChange={(value: any) =>
                          handleInputNumberChange(
                            ["ROBOT_WHEEL_RADIUS_M"],
                            value
                          )
                        }
                        defaultValue={wheelInfo.ROBOT_WHEEL_RADIUS_M}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item
                    label="Wheel Between Distance"
                    name="ROBOT_BETWEEN_WHEEL_DIST_M"
                  >
                    <HorizonDiv>
                      <InputNumber
                        step={0.001}
                        onChange={(value: any) =>
                          handleInputNumberChange(
                            ["ROBOT_BETWEEN_WHEEL_DIST_M"],
                            value
                          )
                        }
                        defaultValue={wheelInfo.ROBOT_BETWEEN_WHEEL_DIST_M}
                      />
                      <Tooltip title="로봇 바퀴 사이 거리">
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
                  <Form.Item label="정격전류" name="RATED_CURRENT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["RATED_CURRENT"], value)
                        }
                        defaultValue={wheelInfo.RATED_CURRENT}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="I2T Limit 전류" name="MAX_CURRENT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["MAX_CURRENT"], value)
                        }
                        defaultValue={wheelInfo.MAX_CURRENT}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="최대 전류" name="MAX_CURRENT_LIMIT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["MAX_CURRENT_LIMIT"], value)
                        }
                        defaultValue={wheelInfo.MAX_CURRENT_LIMIT}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Hall Step" name="HALLSTEP">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["HALLSTEP"], value)
                        }
                        defaultValue={wheelInfo.HALLSTEP}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Hall Sensor Offset" name="HALLSTEP_OFFSET">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["HALLSTEP_OFFSET"], value)
                        }
                        defaultValue={wheelInfo.HALLSTEP_OFFSET}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="P-Gain" name="VEL_PID_GAIN_P">
                    <HorizonDiv>
                      <InputNumber
                        step={0.1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["VEL_PID_GAIN_P"], value)
                        }
                        defaultValue={wheelInfo.VEL_PID_GAIN_P}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="I-Gain" name="VEL_PID_GAIN_I">
                    <HorizonDiv>
                      <InputNumber
                        step={0.1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["VEL_PID_GAIN_I"], value)
                        }
                        defaultValue={wheelInfo.VEL_PID_GAIN_I}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="IP Ratio" name="RATIO_OF_PI_TO_IP">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["RATIO_OF_PI_TO_IP"], value)
                        }
                        defaultValue={wheelInfo.RATIO_OF_PI_TO_IP}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="P-gain(D-axis)" name="CURRENT_CTRL_D_KP">
                    <HorizonDiv>
                      <InputNumber
                        step={0.1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CURRENT_CTRL_D_KP"], value)
                        }
                        defaultValue={wheelInfo.CURRENT_CTRL_D_KP}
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
                      <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="I-gain(D-axis)" name="CURRENT_CTRL_D_KI">
                    <HorizonDiv>
                      <InputNumber
                        step={0.1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CURRENT_CTRL_D_KI"], value)
                        }
                        defaultValue={wheelInfo.CURRENT_CTRL_D_KI}
                      />
                      <Tooltip title="D축 PI 전류 제어기 I-Gain">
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
            {/* Wheel 폼 제목 */}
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
                        add({
                          name: initData.wheel.name,
                          radius: initData.wheel.radius,
                          X: initData.wheel.x,
                          Y: initData.wheel.y,
                          Yaw: initData.wheel.yaw,
                        });
                        const wheelItems =
                          form_odom.getFieldValue("wheelItems") || [];
                        form_odom.setFieldsValue({ wheelItems });
                        setWheelInfo((prev: any) => ({
                          ...prev,
                          wheelItems: wheelItems,
                        }));
                        messageApi.success("바퀴가 추가되었습니다.");
                      }}
                    />
                  )}
                </Form.List>
              </span>
            </div>
            {/* Wheel 폼 리스트 */}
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
                          wheelModuleFocus("odometry", "wheel", index);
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
                            <Form.Item label="Name" name={[field.name, "name"]}>
                              <HorizonDiv>
                                <Select
                                  style={{ width: 300 }}
                                  placeholder="Wheel Name"
                                  options={ODOM_WHEEL_NAME_LIST.map((item) => ({
                                    label: item,
                                    value: item,
                                  }))}
                                  defaultValue={
                                    wheelInfo.wheelItems[index].name ||
                                    initData.wheel.name
                                  }
                                  onChange={(value) => {
                                    form_odom.setFieldsValue({
                                      wheelItems: {
                                        [field.name]: {
                                          name: value,
                                        },
                                      },
                                    });
                                    onFormChange();
                                  }}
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
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "radius"],
                                      value
                                    )
                                  }
                                  defaultValue={
                                    wheelInfo.wheelItems[index].radius ||
                                    initData.wheel.radius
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
                            <Form.Item label="X" name={[field.name, "X"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "X"],
                                      value
                                    )
                                  }
                                  defaultValue={
                                    wheelInfo.wheelItems[index].X ||
                                    initData.wheel.x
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
                            <Form.Item label="Y" name={[field.name, "Y"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={0.01}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "Y"],
                                      value
                                    )
                                  }
                                  defaultValue={
                                    wheelInfo.wheelItems[index].Y ||
                                    initData.wheel.y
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
                            <Form.Item label="Yaw" name={[field.name, "Yaw"]}>
                              <HorizonDiv>
                                <InputNumber
                                  step={1}
                                  onChange={(value: any) =>
                                    handleInputNumberChange(
                                      ["wheelItems", field.name, "Yaw"],
                                      value
                                    )
                                  }
                                  defaultValue={
                                    wheelInfo.wheelItems[index].Yaw ||
                                    initData.wheel.yaw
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
                          </>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </Form.List>
            </div>
          </Space>
        </Form>
      )}
    </>
  );
}

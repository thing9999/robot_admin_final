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
  labelCol: { span: 7 },
  wrapperCol: { span: 19 },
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

  // origin wheelInfo
  const [originWheelInfo, setOriginWheelInfo] = useState<any>({});

  // wheelList
  // const [wheelList, setWheelList] = useState<any[]>([]);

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

    torqueConstant: 150,
    encoderCount: 6000,
    ratedCurrent: 100,
    hallStep: 26451,
    hallStepOffset: 1023,
    gearRatio: 300,
    polePairs: 5,
    wheelDiameter: 253,
    maxCurrentI2t: 1800,
    maxCurrentTorque: 1800,
    maxVel: 1000,
    acceleration: 1000,
    velGainKp: 450,
    velGainKi: 200,
    ratioPi2ip: 100,
    curGainDKp: 50,
    curGainDKi: 10,
    curGainDKa: 0,
    curGainQKp: 50,
    curGainQKi: 10,
    curGainQKa: 0,
    velCtrlLpfCoef: 10,
    ballscrewLead: 0,
    jackscrewGearRatio: 0,
    liftStroke: 0,
    liftTargetVel: 0,
    reverseDirection: 1,
    swapLeftRight: 0,
    motorVoltage: 1,
    velCtrlLpf: 1,
    encHallDirReverse: 0,
    disableParamUpdate: 0,

    wheel: {
      name: "middle_right",
      radius: 0.001,
      X: 0.0,
      Y: 0.56,
      Yaw: 0,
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
    const wheels = createWheel(items);

    setWheelInfo((prev: any) => {
      const updatedWheel = {
        ...prev,
        ...wheels,
      };
      saveConfig(updatedWheel); // 필요 시 활성화
      return updatedWheel;
    });
  };

  // yaml 저장
  const saveConfig = async (jsonData: any) => {
    try {
      const newData = { ...jsonData };
      delete newData.wheelItems;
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

        // const formattedWheelItems = wheelArray.map((wheel) => ({
        //   name: wheel.name,
        //   radius: wheel.radius,
        //   X: wheel.X,
        //   Y: wheel.Y,
        //   Yaw: wheel.Yaw,
        // }));

        // Form 값 매핑
        const formValues = {
          WHEEL_TYPE: data.WHEEL_TYPE,
          WHEEL_DISTANCE_X: data.WHEEL_DISTANCE_X,
          WHEEL_DISTANCE_Y: data.WHEEL_DISTANCE_Y,

          TORQUE_CONSTANT: data.TORQUE_CONSTANT,
          ENCODER_COUNT: data.ENCODER_COUNT,
          RATED_CURRENT: data.RATED_CURRENT,
          HALLSTEP: data.HALLSTEP,
          HALLSTEP_OFFSET: data.HALLSTEP_OFFSET,
          GEAR_RATIO: data.GEAR_RATIO,
          POLE_PAIRS: data.POLE_PAIRS,
          WHEEL_DIAMETER: data.WHEEL_DIAMETER,
          MAX_CURRENT_I2T: data.MAX_CURRENT_I2T,
          MAX_CURRENT_TORQUE: data.MAX_CURRENT_TORQUE,
          MAX_VEL: data.MAX_VEL,
          ACCELERATION: data.ACCELERATION,
          VEL_GAIN_KP: data.VEL_GAIN_KP,
          VEL_GAIN_KI: data.VEL_GAIN_KI,
          RATIO_PI2IP: data.RATIO_PI2IP,
          CUR_GAIN_D_KP: data.CUR_GAIN_D_KP,
          CUR_GAIN_D_KI: data.CUR_GAIN_D_KI,
          CUR_GAIN_D_KA: data.CUR_GAIN_D_KA,
          CUR_GAIN_Q_KP: data.CUR_GAIN_Q_KP,
          CUR_GAIN_Q_KI: data.CUR_GAIN_Q_KI,
          CUR_GAIN_Q_KA: data.CUR_GAIN_Q_KA,
          VEL_CTRL_LPF_COEF: data.VEL_CTRL_LPF_COEF,
          BALLSCREW_LEAD: data.BALLSCREW_LEAD,
          JACKSCREW_GEAR_RATIO: data.JACKSCREW_GEAR_RATIO,
          LIFT_STROKE: data.LIFT_STROKE,
          LIFT_TARGET_VEL: data.LIFT_TARGET_VEL,
          REVERSE_DIRECTION: data.REVERSE_DIRECTION,
          SWAP_LEFT_RIGHT: data.SWAP_LEFT_RIGHT,
          MOTOR_VOLTAGE: data.MOTOR_VOLTAGE,
          VEL_CTRL_LPF: data.VEL_CTRL_LPF,
          ENC_HALL_DIR_REVERSE: data.ENC_HALL_DIR_REVERSE,
          DISABLE_PARAM_UPDATE: data.DISABLE_PARAM_UPDATE,

          wheelItems: wheelArray,
          // wheelItems: formattedWheelItems,
        };

        form_odom.setFieldsValue(formValues);
        setWheelInfo(formValues);
        setOriginWheelInfo(formValues);
        // setWheelList(formattedWheelItems);

        // messageApi.success("Config loaded successfully");
      } else {
        messageApi.warning("motor.yaml 파일이 비어 있습니다");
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
          // onValuesChange={onFormChange}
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
                          options={ODOM_WHEEL_TYPE_LIST.map((item) => ({
                            label: item,
                            value: item,
                          }))}
                          defaultValue={wheelInfo.WHEEL_TYPE}
                          onChange={(value) => {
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
                      </div>
                      {/* <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button> */}
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Distance X" name="WHEEL_DISTANCE_X">
                    <HorizonDiv>
                      <InputNumber
                        step={0.001}
                        onChange={(value: any) =>
                          handleInputNumberChange(["WHEEL_DISTANCE_X"], value)
                        }
                        defaultValue={originWheelInfo.WHEEL_DISTANCE_X}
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
                      <Button
                        size="small"
                        style={{ marginLeft: "auto" }}
                        onClick={() => {
                          form_odom.resetFields(["WHEEL_DISTANCE_X"]);
                          form_odom.setFieldsValue({
                            WHEEL_DISTANCE_X: originWheelInfo.WHEEL_DISTANCE_X,
                          });
                          onFormChange();
                        }}
                      >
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
                        defaultValue={originWheelInfo.WHEEL_DISTANCE_Y}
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
                      <Button
                        size="small"
                        style={{ marginLeft: "auto" }}
                        onClick={() => {
                          form_odom.resetFields(["WHEEL_DISTANCE_Y"]);
                          form_odom.setFieldsValue({
                            WHEEL_DISTANCE_Y: originWheelInfo.WHEEL_DISTANCE_Y,
                          });
                          onFormChange();
                        }}
                      >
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
                  <Form.Item label="Torque Constant" name="TORQUE_CONSTANT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["TORQUE_CONSTANT"], value)
                        }
                        defaultValue={originWheelInfo.TORQUE_CONSTANT}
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
                        onClick={() => {
                          form_odom.resetFields(["TORQUE_CONSTANT"]);
                          form_odom.setFieldsValue({
                            TORQUE_CONSTANT: originWheelInfo.TORQUE_CONSTANT,
                          });
                          onFormChange();
                        }}
                      >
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
                        defaultValue={originWheelInfo.ENCODER_COUNT}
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
                        onClick={() => {
                          form_odom.resetFields(["ENCODER_COUNT"]);
                          form_odom.setFieldsValue({
                            ENCODER_COUNT: originWheelInfo.ENCODER_COUNT,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="정격 전류" name="RATED_CURRENT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["RATED_CURRENT"], value)
                        }
                        defaultValue={originWheelInfo.RATED_CURRENT}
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
                        onClick={() => {
                          form_odom.resetFields(["RATED_CURRENT"]);
                          form_odom.setFieldsValue({
                            RATED_CURRENT: originWheelInfo.RATED_CURRENT,
                          });
                          onFormChange();
                        }}
                      >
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
                        defaultValue={originWheelInfo.HALLSTEP}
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
                        onClick={() => {
                          form_odom.resetFields(["HALLSTEP"]);
                          form_odom.setFieldsValue({
                            HALLSTEP: originWheelInfo.HALLSTEP,
                          });
                          onFormChange();
                        }}
                      >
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
                        defaultValue={originWheelInfo.HALLSTEP_OFFSET}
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
                        onClick={() => {
                          form_odom.resetFields(["HALLSTEP_OFFSET"]);
                          form_odom.setFieldsValue({
                            HALLSTEP_OFFSET: originWheelInfo.HALLSTEP_OFFSET,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Gear Ratio" name="GEAR_RATIO">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["GEAR_RATIO"], value)
                        }
                        defaultValue={originWheelInfo.GEAR_RATIO}
                      />
                      <Tooltip title="Gear Ratio">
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
                          form_odom.resetFields(["GEAR_RATIO"]);
                          form_odom.setFieldsValue({
                            GEAR_RATIO: originWheelInfo.GEAR_RATIO,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Pole Pairs" name="POLE_PAIRS">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["POLE_PAIRS"], value)
                        }
                        defaultValue={originWheelInfo.POLE_PAIRS}
                      />
                      <Tooltip title="Pole Pairs">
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
                          form_odom.resetFields(["POLE_PAIRS"]);
                          form_odom.setFieldsValue({
                            POLE_PAIRS: originWheelInfo.POLE_PAIRS,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Wheel Diameter" name="WHEEL_DIAMETER">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["WHEEL_DIAMETER"], value)
                        }
                        defaultValue={originWheelInfo.WHEEL_DIAMETER}
                      />
                      <Tooltip title="Wheel Diameter">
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
                          form_odom.resetFields(["WHEEL_DIAMETER"]);
                          form_odom.setFieldsValue({
                            WHEEL_DIAMETER: originWheelInfo.WHEEL_DIAMETER,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="I2T Limit 전류" name="MAX_CURRENT_I2T">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["MAX_CURRENT_I2T"], value)
                        }
                        defaultValue={originWheelInfo.MAX_CURRENT_I2T}
                      />
                      <Tooltip title="I2T Limit 전류">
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
                          form_odom.resetFields(["MAX_CURRENT_I2T"]);
                          form_odom.setFieldsValue({
                            MAX_CURRENT_I2T: originWheelInfo.MAX_CURRENT_I2T,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="최대 전류" name="MAX_CURRENT_TORQUE">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["MAX_CURRENT_TORQUE"], value)
                        }
                        defaultValue={originWheelInfo.MAX_CURRENT_TORQUE}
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
                        onClick={() => {
                          form_odom.resetFields(["MAX_CURRENT_TORQUE"]);
                          form_odom.setFieldsValue({
                            MAX_CURRENT_TORQUE:
                              originWheelInfo.MAX_CURRENT_TORQUE,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="최대 속도" name="MAX_VEL">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["MAX_VEL"], value)
                        }
                        defaultValue={originWheelInfo.MAX_VEL}
                      />
                      <Tooltip title="최대 속도">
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
                          form_odom.resetFields(["MAX_VEL"]);
                          form_odom.setFieldsValue({
                            MAX_VEL: originWheelInfo.MAX_VEL,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="가속도" name="ACCELERATION">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["ACCELERATION"], value)
                        }
                        defaultValue={originWheelInfo.ACCELERATION}
                      />
                      <Tooltip title="가속도">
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
                          form_odom.resetFields(["ACCELERATION"]);
                          form_odom.setFieldsValue({
                            ACCELERATION: originWheelInfo.ACCELERATION,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="P-Gain" name="VEL_GAIN_KP">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["VEL_GAIN_KP"], value)
                        }
                        defaultValue={originWheelInfo.VEL_GAIN_KP}
                      />
                      <Tooltip title="P-Gain">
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
                          form_odom.resetFields(["VEL_GAIN_KP"]);
                          form_odom.setFieldsValue({
                            VEL_GAIN_KP: originWheelInfo.VEL_GAIN_KP,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="I-Gain" name="VEL_GAIN_KI">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["VEL_GAIN_KI"], value)
                        }
                        defaultValue={originWheelInfo.VEL_GAIN_KI}
                      />
                      <Tooltip title="I-Gain">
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
                          form_odom.resetFields(["VEL_GAIN_KI"]);
                          form_odom.setFieldsValue({
                            VEL_GAIN_KI: originWheelInfo.VEL_GAIN_KI,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="IP Ratio" name="RATIO_PI2IP">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["RATIO_PI2IP"], value)
                        }
                        defaultValue={originWheelInfo.RATIO_PI2IP}
                      />
                      <Tooltip title="IP Ratio">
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
                          form_odom.resetFields(["RATIO_PI2IP"]);
                          form_odom.setFieldsValue({
                            RATIO_PI2IP: originWheelInfo.RATIO_PI2IP,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="P-Gain (D-axis)" name="CUR_GAIN_D_KP">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CUR_GAIN_D_KP"], value)
                        }
                        defaultValue={originWheelInfo.CUR_GAIN_D_KP}
                      />
                      <Tooltip title="P-Gain (D-axis)">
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
                          form_odom.resetFields(["CUR_GAIN_D_KP"]);
                          form_odom.setFieldsValue({
                            CUR_GAIN_D_KP: originWheelInfo.CUR_GAIN_D_KP,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="P-Gain (Q-axis)" name="CUR_GAIN_Q_KP">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CUR_GAIN_Q_KP"], value)
                        }
                        defaultValue={originWheelInfo.CUR_GAIN_Q_KP}
                      />
                      <Tooltip title="P-Gain (Q-axis)">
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
                          form_odom.resetFields(["CUR_GAIN_Q_KP"]);
                          form_odom.setFieldsValue({
                            CUR_GAIN_Q_KP: originWheelInfo.CUR_GAIN_Q_KP,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="I-Gain (D-axis)" name="CUR_GAIN_D_KI">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CUR_GAIN_D_KI"], value)
                        }
                        defaultValue={originWheelInfo.CUR_GAIN_D_KI}
                      />
                      <Tooltip title="I-Gain (D-axis)">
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
                          form_odom.resetFields(["CUR_GAIN_D_KI"]);
                          form_odom.setFieldsValue({
                            CUR_GAIN_D_KI: originWheelInfo.CUR_GAIN_D_KI,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="I-Gain (Q-axis)" name="CUR_GAIN_Q_KI">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CUR_GAIN_Q_KI"], value)
                        }
                        defaultValue={originWheelInfo.CUR_GAIN_Q_KI}
                      />
                      <Tooltip title="I-Gain (Q-axis)">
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
                          form_odom.resetFields(["CUR_GAIN_Q_KI"]);
                          form_odom.setFieldsValue({
                            CUR_GAIN_Q_KI: originWheelInfo.CUR_GAIN_Q_KI,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Anti wind-up (D-axis)" name="CUR_GAIN_D_KA">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CUR_GAIN_D_KA"], value)
                        }
                        defaultValue={originWheelInfo.CUR_GAIN_D_KA}
                      />
                      <Tooltip title="Anti wind-up (D-axis)">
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
                          form_odom.resetFields(["CUR_GAIN_D_KA"]);
                          form_odom.setFieldsValue({
                            CUR_GAIN_D_KA: originWheelInfo.CUR_GAIN_D_KA,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Anti wind-up (Q-axis)" name="CUR_GAIN_Q_KA">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["CUR_GAIN_Q_KA"], value)
                        }
                        defaultValue={originWheelInfo.CUR_GAIN_Q_KA}
                      />
                      <Tooltip title="Anti wind-up (Q-axis)">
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
                          form_odom.resetFields(["CUR_GAIN_Q_KA"]);
                          form_odom.setFieldsValue({
                            CUR_GAIN_Q_KA: originWheelInfo.CUR_GAIN_Q_KA,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item
                    label="속도제어기 출력 LPF 계수"
                    name="VEL_CTRL_LPF_COEF"
                  >
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["VEL_CTRL_LPF_COEF"], value)
                        }
                        defaultValue={originWheelInfo.VEL_CTRL_LPF_COEF}
                      />
                      <Tooltip title="속도제어기 출력 LPF 계수">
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
                          form_odom.resetFields(["VEL_CTRL_LPF_COEF"]);
                          form_odom.setFieldsValue({
                            VEL_CTRL_LPF_COEF:
                              originWheelInfo.VEL_CTRL_LPF_COEF,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Ballscrew Lead" name="BALLSCREW_LEAD">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["BALLSCREW_LEAD"], value)
                        }
                        defaultValue={originWheelInfo.BALLSCREW_LEAD}
                      />
                      <Tooltip title="Ballscrew Lead">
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
                          form_odom.resetFields(["BALLSCREW_LEAD"]);
                          form_odom.setFieldsValue({
                            BALLSCREW_LEAD: originWheelInfo.BALLSCREW_LEAD,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item
                    label="Jackscrew Gear Ratio"
                    name="JACKSCREW_GEAR_RATIO"
                  >
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(
                            ["JACKSCREW_GEAR_RATIO"],
                            value
                          )
                        }
                        defaultValue={originWheelInfo.JACKSCREW_GEAR_RATIO}
                      />
                      <Tooltip title="Jackscrew Gear Ratio">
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
                          form_odom.resetFields(["JACKSCREW_GEAR_RATIO"]);
                          form_odom.setFieldsValue({
                            JACKSCREW_GEAR_RATIO:
                              originWheelInfo.JACKSCREW_GEAR_RATIO,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Lift Stroke" name="LIFT_STROKE">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["LIFT_STROKE"], value)
                        }
                        defaultValue={originWheelInfo.LIFT_STROKE}
                      />
                      <Tooltip title="Lift Stroke">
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
                          form_odom.resetFields(["LIFT_STROKE"]);
                          form_odom.setFieldsValue({
                            LIFT_STROKE: originWheelInfo.LIFT_STROKE,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Lift 속도" name="LIFT_TARGET_VEL">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["LIFT_TARGET_VEL"], value)
                        }
                        defaultValue={originWheelInfo.LIFT_TARGET_VEL}
                      />
                      <Tooltip title="Lift 속도">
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
                          form_odom.resetFields(["LIFT_TARGET_VEL"]);
                          form_odom.setFieldsValue({
                            LIFT_TARGET_VEL: originWheelInfo.LIFT_TARGET_VEL,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="주행 방향 반전" name="REVERSE_DIRECTION">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["REVERSE_DIRECTION"], value)
                        }
                        defaultValue={originWheelInfo.REVERSE_DIRECTION}
                      />
                      <Tooltip title="0: 미반전, 1: 반전">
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
                          form_odom.resetFields(["REVERSE_DIRECTION"]);
                          form_odom.setFieldsValue({
                            REVERSE_DIRECTION:
                              originWheelInfo.REVERSE_DIRECTION,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="좌우 방향 반전" name="SWAP_LEFT_RIGHT">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["SWAP_LEFT_RIGHT"], value)
                        }
                        defaultValue={originWheelInfo.SWAP_LEFT_RIGHT}
                      />
                      <Tooltip title="0: 미반전, 1: 반전">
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
                          form_odom.resetFields(["SWAP_LEFT_RIGHT"]);
                          form_odom.setFieldsValue({
                            SWAP_LEFT_RIGHT: originWheelInfo.SWAP_LEFT_RIGHT,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item label="Motor 입력 전압" name="MOTOR_VOLTAGE">
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["MOTOR_VOLTAGE"], value)
                        }
                        defaultValue={originWheelInfo.MOTOR_VOLTAGE}
                      />
                      <Tooltip title="0: 24V, 1: 48V">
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
                          form_odom.resetFields(["MOTOR_VOLTAGE"]);
                          form_odom.setFieldsValue({
                            MOTOR_VOLTAGE: originWheelInfo.MOTOR_VOLTAGE,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item
                    label="속도제어기출력 LPF사용여부"
                    name="VEL_CTRL_LPF"
                  >
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(["VEL_CTRL_LPF"], value)
                        }
                        defaultValue={originWheelInfo.VEL_CTRL_LPF}
                      />
                      <Tooltip title="0: 미사용, 1: 사용">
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
                          form_odom.resetFields(["VEL_CTRL_LPF"]);
                          form_odom.setFieldsValue({
                            VEL_CTRL_LPF: originWheelInfo.VEL_CTRL_LPF,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item
                    label="모터정회전시 Encoder Count 증감여부"
                    name="ENC_HALL_DIR_REVERSE"
                  >
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(
                            ["ENC_HALL_DIR_REVERSE"],
                            value
                          )
                        }
                        defaultValue={originWheelInfo.ENC_HALL_DIR_REVERSE}
                      />
                      <Tooltip title="0: 증가, 1: 감소">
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
                          form_odom.resetFields(["ENC_HALL_DIR_REVERSE"]);
                          form_odom.setFieldsValue({
                            ENC_HALL_DIR_REVERSE:
                              originWheelInfo.ENC_HALL_DIR_REVERSE,
                          });
                          onFormChange();
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>

                  <Form.Item
                    label="Parameter Update 미사용"
                    name="DISABLE_PARAM_UPDATE"
                  >
                    <HorizonDiv>
                      <InputNumber
                        step={1}
                        onChange={(value: any) =>
                          handleInputNumberChange(
                            ["DISABLE_PARAM_UPDATE"],
                            value
                          )
                        }
                        defaultValue={originWheelInfo.DISABLE_PARAM_UPDATE}
                      />
                      <Tooltip title="Parameter Update 미사용">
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
                          form_odom.resetFields(["DISABLE_PARAM_UPDATE"]);
                          form_odom.setFieldsValue({
                            DISABLE_PARAM_UPDATE:
                              originWheelInfo.DISABLE_PARAM_UPDATE,
                          });
                          onFormChange();
                        }}
                      >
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
                          X: initData.wheel.X,
                          Y: initData.wheel.Y,
                          Yaw: initData.wheel.Yaw,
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
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                  }}
                                >
                                  <Select
                                    style={{ width: 300 }}
                                    placeholder="Wheel Name"
                                    options={ODOM_WHEEL_NAME_LIST.map(
                                      (item) => ({
                                        label: item,
                                        value: item,
                                      })
                                    )}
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
                                </div>
                                {/* <Button
                                  size="small"
                                  style={{ marginLeft: "auto" }}
                                >
                                  초기화
                                </Button> */}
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
                                    originWheelInfo.wheelItems[index]?.radius ||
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
                                  onClick={() => {
                                    form_odom.resetFields([
                                      ["wheelItems", field.name, "radius"],
                                    ]);
                                    form_odom.setFieldsValue({
                                      wheelItems: {
                                        [field.name]: {
                                          radius:
                                            originWheelInfo.wheelItems[index]
                                              .radius || initData.wheel.radius,
                                        },
                                      },
                                    });
                                    onFormChange();
                                  }}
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
                                    originWheelInfo.wheelItems[index]?.X ||
                                    initData.wheel.X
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
                                  onClick={() => {
                                    form_odom.resetFields([
                                      ["wheelItems", field.name, "X"],
                                    ]);
                                    form_odom.setFieldsValue({
                                      wheelItems: {
                                        [field.name]: {
                                          X:
                                            originWheelInfo.wheelItems[index]
                                              .X || initData.wheel.X,
                                        },
                                      },
                                    });
                                    onFormChange();
                                  }}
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
                                    originWheelInfo.wheelItems[index]?.Y ||
                                    initData.wheel.Y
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
                                  onClick={() => {
                                    form_odom.resetFields([
                                      ["wheelItems", field.name, "Y"],
                                    ]);
                                    form_odom.setFieldsValue({
                                      wheelItems: {
                                        [field.name]: {
                                          Y:
                                            originWheelInfo.wheelItems[index]
                                              .Y || initData.wheel.Y,
                                        },
                                      },
                                    });
                                    onFormChange();
                                  }}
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
                                    initData.wheel.Yaw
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
                                  onClick={() => {
                                    form_odom.resetFields([
                                      ["wheelItems", field.name, "Yaw"],
                                    ]);
                                    form_odom.setFieldsValue({
                                      wheelItems: {
                                        [field.name]: {
                                          Yaw:
                                            originWheelInfo.wheelItems[index]
                                              .Yaw || initData.wheel.Yaw,
                                        },
                                      },
                                    });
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
                )}
              </Form.List>
            </div>
          </Space>
        </Form>
      )}
    </>
  );
}

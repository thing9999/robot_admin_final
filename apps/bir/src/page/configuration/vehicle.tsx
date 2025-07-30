import React, { useRef, useState, useEffect, useLayoutEffect } from "react";
import { useDispatch } from "react-redux";
import { savedRobotStatus } from "../../reducer/configReducer";
import {
  Space,
  Card,
  message,
  Tooltip,
  Form,
  Button,
  Input,
  InputNumber,
  Select,
  Popconfirm,
} from "antd";
import {
  InfoCircleTwoTone,
  PlusCircleTwoTone,
  CloseOutlined,
  DownOutlined,
  UpOutlined,
  CheckOutlined,
  CloudDownloadOutlined,
} from "@ant-design/icons";
import {
  GEOMETRY_TYPE_CIRCULAR,
  GEOMETRY_TYPE_RECTANGULAR,
  GEOMETRY_TYPE_LIST,
} from "../../constants/configuration";

import { MdHelp } from "react-icons/md";
import styled from "styled-components";
import { readConfig, writeConfig, writeEnv, fileDownload } from "../../api/api";
import { VEHICLE_TYPE_LIST } from "../../constants/configuration";
import { to2Fix } from "../../utils/common";

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 20 },
};

const HorizonDiv = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%; /* 부모 너비를 모두 사용 */
  justify-content: space-between;
`;

export default function Vehicle() {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const [form_vehicle] = Form.useForm();

  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
  const [collapsedGeometry, setCollapsedGeometry] = useState<{
    [key: number]: boolean;
  }>({});

  // 원본 default_device 값
  const [defaultDevice, setDefaultDevice] = useState<any>({});

  // geometryList
  const [geometryList, setGeometryList] = useState<any[]>([]);

  // yaml 파일명
  const YAML_NAME = "default_device.yaml";

  // env 파일명
  const ENV_NAME = "amr_container.env";

  // 초기값
  const initRobot = {
    base: {
      model: "lift",
      name: "init_name",
      frame_id: "init_frame_id",
    },
    geometry: {
      type: "rectangular",
      radius: 1.0,
      width: 0.6,
      length: 1.3,
      centerX: 0.1,
      centerY: 0.0,
    },
  };

  const success = () => {
    messageApi.open({
      type: "success",
      content: "요소가 추가 됩니다",
    });
  };

  const onResetName = (fieldName: any) => {
    console.log("여기 실행");
    form_vehicle.resetFields([fieldName]);
  };

  // handleInputNumberChange 수정: undefined 값 처리
  const handleInputNumberChange = (
    fieldName: string,
    index: number,
    value: number | null
  ) => {
    // undefined일 경우 기본값으로 대체
    const safeValue =
      value ??
      initRobot.geometry[fieldName as keyof typeof initRobot.geometry] ??
      0;
    form_vehicle.setFieldsValue({
      geometryItems: {
        [index]: {
          [fieldName]: safeValue,
        },
      },
    });
    onFormChange();
  };

  // Type 변경 시 초기화 로직 추가
  const handleTypeChange = (index: number, value: string) => {
    const currentValues = form_vehicle.getFieldsValue();
    const geometryItem = currentValues.geometryItems[index] || {};

    // Type에 따라 초기화 값 설정
    const updatedFields = {
      type: value,
      centerX: geometryItem.centerX ?? initRobot.geometry.centerX,
      centerY: geometryItem.centerY ?? initRobot.geometry.centerY,
      ...(value === GEOMETRY_TYPE_CIRCULAR
        ? { radius: geometryItem.radius ?? initRobot.geometry.radius }
        : {
            width: geometryItem.width ?? initRobot.geometry.width,
            length: geometryItem.length ?? initRobot.geometry.length,
          }),
    };

    form_vehicle.setFieldsValue({
      geometryItems: {
        [index]: updatedFields,
      },
    });

    // geometryList 동기화
    setGeometryList((prev) => {
      const newList = [...prev];
      newList[index] = updatedFields;
      return newList;
    });

    onFormChange();
  };

  const onFormChange = () => {
    const items = form_vehicle.getFieldsValue();
    const geometrys = createGeometry(items);

    // defaultDevice 업데이트
    setDefaultDevice((prev: any) => {
      const updatedDevice = {
        ...prev,
        robot: {
          ...prev.robot,
          base: {
            model: items.model || prev.robot.base.model,
            name: items.name || prev.robot.base.name,
            frame_id: items.frame_id || prev.robot.base.frame_id,
            ...geometrys,
          },
        },
      };
      return updatedDevice;
    });
  };

  // sensors 생성 함수
  const createGeometry = (items: any) => {
    const geometrys: any = {};

    // lidarItems 처리
    items.geometryItems?.forEach((geometry: any, index: any) => {
      geometrys[`geometry${index + 1}`] = {
        type: geometry.type,
        center: {
          x: geometry.centerX,
          y: geometry.centerY,
        },
        // geometry.type에 따라 radius 또는 width, length 추가
        ...(geometry.type === GEOMETRY_TYPE_CIRCULAR
          ? { radius: geometry.radius }
          : geometry.type === GEOMETRY_TYPE_RECTANGULAR
          ? { width: geometry.width, length: geometry.length }
          : {}),
      };
    });

    return geometrys;
  };

  // yaml 저장
  const saveConfig = async (jsonData: any) => {
    try {
      // env 파일 등록
      await writeEnv(import.meta.env.VITE_DEVICE_ENV_PATH, ENV_NAME, {
        MODEL_TYPE: jsonData.robot.base.model,
      });

      // yaml 파일 등록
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

  const onFinish = (items: any) => {
    const geometrys = createGeometry(items);

    // 상태 업데이트 및 saveConfig 호출
    setDefaultDevice((prev: any) => {
      const updatedDevice = {
        ...prev,
        robot: {
          ...prev.robot,
          base: {
            model: items.model,
            name: items.name,
            frame_id: items.frame_id,
            ...geometrys, // geometrys 객체를 추가
          },
        },
      };
      saveConfig(updatedDevice); // 필요 시 활성화
      return updatedDevice;
    });
  };

  // GEOMETRY 카드 토글 함수
  const toggleGeometryCollapse = (fieldName: number) => {
    setCollapsedGeometry((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const readConfigLn = async () => {
    try {
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );

      if (response.success) {
        const base = response.data.robot.base;

        const geometryArray: any[] = Object.keys(base)
          .filter((key) => key.startsWith("geometry"))
          .map((key) => base[key]);

        const formattedGeometryItems = geometryArray.map((geometry) => ({
          type: geometry.type,
          radius: geometry.radius,
          width: geometry.width,
          length: geometry.length,
          centerX: geometry.center.x,
          centerY: geometry.center.y,
        }));

        // 폼 초기값 설정
        const formValues = {
          model: base.model || initRobot.base.model,
          frame_id: base.frame_id || initRobot.base.frame_id,
          name: base.name || initRobot.base.name,
          geometryItems: formattedGeometryItems,
        };

        form_vehicle.setFieldsValue(formValues); // 폼 값 설정
        setDefaultDevice(response.data); // 상태 업데이트
        setGeometryList(formattedGeometryItems);

        // setIsFormInitialized(true);
      } else {
        // 파일이 없을 경우(초기세팅)
        messageApi.warning(response.message);
        // 기본값으로 폼 초기화
        form_vehicle.setFieldsValue({
          model: initRobot.base.model,
          frame_id: initRobot.base.frame_id,
          name: initRobot.base.name,
          geometryItems: [],
        });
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

  useLayoutEffect(() => {
    readConfigLn();
  }, []);

  useEffect(() => {
    dispatch(savedRobotStatus(defaultDevice));
  }, [defaultDevice, dispatch]);

  return (
    <>
      {contextHolder}
      {defaultDevice.robot && (
        <Form
          {...layout}
          form={form_vehicle}
          name="vehicle_form_complex"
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
                <InfoCircleTwoTone twoToneColor="#ed2432" /> The used vehicle
                type and input.
              </div>

              <div>
                <Popconfirm
                  title="적용 하시겠습니까?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => form_vehicle.submit()} // Popconfirm 확인 시 폼 제출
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

            {/* Vehicle Info 폼 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
              }}
            >
              <span style={{ color: "#FFF" }}>Vehicle Info. </span>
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
            {/* Vehicle Info 폼 제목 종료 */}
            {/* Vehicle Info 폼 시작 */}
            <div>
              <div
                style={{
                  display: "flex",
                  rowGap: 16,
                  flexDirection: "column",
                }}
              >
                <Card style={{ width: "100%" }} size="small">
                  <Form.Item
                    label="Type"
                    name="model"
                    // rules={[{ required: true, message: "Type을 선택하세요" }]}
                  >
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
                          placeholder="Robot Type"
                          options={VEHICLE_TYPE_LIST.map((item) => ({
                            label: item,
                            value: item,
                          }))}
                          defaultValue={
                            defaultDevice.robot?.base?.model ||
                            initRobot.base.model
                          }
                          onChange={(value) => {
                            form_vehicle.setFieldsValue({ model: value });
                            onFormChange();
                          }}
                        />
                        <Tooltip title="TYPE">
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
                        onClick={() => form_vehicle.resetFields(["model"])}
                      >
                        초기화
                      </Button> */}
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Frame ID" name="frame_id">
                    <HorizonDiv>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <Input
                          style={{ width: "300px" }}
                          defaultValue={
                            defaultDevice.robot?.base?.frame_id ||
                            initRobot.base.frame_id
                          }
                        />
                        <Tooltip title="SITE">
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
                      <Button
                        size="small"
                        style={{ marginLeft: "auto" }}
                        onClick={() => {
                          // 특정 필드 초기화
                          form_vehicle.resetFields(["frame_id"]);

                          // 초기값 설정
                          const initialFrameId =
                            defaultDevice.robot?.base?.frame_id ||
                            initRobot.base.frame_id;
                          form_vehicle.setFieldsValue({
                            frame_id: initialFrameId,
                          });
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                  <Form.Item label="Name" name="name">
                    <HorizonDiv>
                      <Input
                        // value={wheelInfo.distanceY}
                        // onChange={(value) =>
                        //   handleInputNumberChange(["distanceY"], value)
                        // }
                        style={{ width: "300px" }}
                        defaultValue={
                          defaultDevice?.robot?.base?.name ||
                          initRobot.base.name
                        }
                      />
                      <Tooltip title="NAME">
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
                          form_vehicle.resetFields(["name"]);

                          // 초기값 설정
                          const initialFrameId =
                            defaultDevice.robot?.base?.name ||
                            initRobot.base.name;
                          form_vehicle.setFieldsValue({
                            name: initialFrameId,
                          });
                        }}
                      >
                        초기화
                      </Button>
                    </HorizonDiv>
                  </Form.Item>
                </Card>
              </div>
            </div>
            {/* Vehicle Info 폼 종료 */}
            {/* Gerometry 폼 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
                marginTop: "16px",
              }}
            >
              <span style={{ color: "#FFF" }}>GEOMETRYs </span>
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
                <Form.List name="geometryItems">
                  {(_, { add }) => (
                    <PlusCircleTwoTone
                      style={{ fontSize: "20px" }}
                      onClick={() => {
                        if (_.length === 6) {
                          messageApi.warning(
                            "최대 6개의 Geometry를 추가할 수 있습니다."
                          );
                          return;
                        }
                        add({
                          type: initRobot.geometry.type,
                          radius: initRobot.geometry.radius,
                          width: initRobot.geometry.width,
                          length: initRobot.geometry.length,
                          centerX: initRobot.geometry.centerX,
                          centerY: initRobot.geometry.centerY,
                        });
                      }}
                    />
                  )}
                </Form.List>
              </span>
            </div>
            {/* Geometry 폼 제목 종료 */}
            {/* Geometry 폼 리스트 시작 */}
            <div>
              <Form.List name="geometryItems">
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
                        title={
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            geometry{field.name + 1}
                            {collapsedGeometry[field.name] ? (
                              <DownOutlined
                                onClick={() =>
                                  toggleGeometryCollapse(field.name)
                                }
                              />
                            ) : (
                              <UpOutlined
                                onClick={() =>
                                  toggleGeometryCollapse(field.name)
                                }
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
                            onConfirm={() => {
                              remove(field.name);
                              setCollapsedGeometry((prev) => {
                                const newState = { ...prev };
                                delete newState[field.name];
                                return newState;
                              });
                            }}
                          >
                            <CloseOutlined />
                          </Popconfirm>
                        }
                      >
                        {!collapsedGeometry[field.name] && (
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
                                    placeholder="Robot Shape"
                                    defaultValue={
                                      geometryList[index]?.type ||
                                      initRobot.geometry.type
                                    }
                                    options={GEOMETRY_TYPE_LIST.map((item) => ({
                                      label: item,
                                      value: item,
                                    }))}
                                    onChange={(value) => {
                                      handleTypeChange(field.name, value);
                                    }}
                                  />
                                  <Tooltip title="Robot Shape">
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
                                    form_vehicle.resetFields([
                                      ["geometryItems", field.name, "type"],
                                    ]);

                                    // 초기값으로 설정
                                    form_vehicle.setFieldsValue({
                                      geometryItems: {
                                        [field.name]: {
                                          type: geometryList[index]?.type, // 초기값으로 설정
                                        },
                                      },
                                    });

                                    // 디버깅: 초기화 후 폼 값 확인
                                    console.log(
                                      "Form values after reset:",
                                      form_vehicle.getFieldsValue()
                                    );

                                    // geometryList 동기화
                                    // setGeometryList((prev) => {
                                    //   const newList = [...prev];
                                    //   newList[field.name] = {
                                    //     ...newList[field.name],
                                    //     type: initRobot.geometry.type,
                                    //   };
                                    //   return newList;
                                    // });

                                    // 폼 데이터 변경 반영
                                    onFormChange();
                                  }}
                                >
                                  초기화
                                </Button> */}
                              </HorizonDiv>
                            </Form.Item>

                            <Form.Item noStyle shouldUpdate>
                              {({ getFieldValue }) => {
                                const type =
                                  getFieldValue([
                                    "geometryItems",
                                    field.name,
                                    "type",
                                  ]) || GEOMETRY_TYPE_RECTANGULAR;

                                return (
                                  <>
                                    <Form.Item
                                      label="Center.X"
                                      name={[field.name, "centerX"]}
                                    >
                                      <HorizonDiv>
                                        <InputNumber
                                          step={0.01}
                                          defaultValue={
                                            to2Fix(
                                              geometryList[index]?.centerX
                                            ) || initRobot.geometry.centerX
                                          }
                                          onChange={(value: any) =>
                                            handleInputNumberChange(
                                              "centerX",
                                              field.name,
                                              value
                                            )
                                          }
                                        />
                                        <Tooltip title="Robot center x in meter">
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
                                            form_vehicle.resetFields([
                                              [
                                                "geometryItems",
                                                field.name,
                                                "centerX",
                                              ],
                                            ]);

                                            form_vehicle.setFieldsValue({
                                              geometryItems: {
                                                [field.name]: {
                                                  centerX:
                                                    to2Fix(
                                                      geometryList[index]
                                                        ?.centerX
                                                    ) ||
                                                    initRobot.geometry.centerX,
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
                                      label="Center.Y"
                                      name={[field.name, "centerY"]}
                                    >
                                      <HorizonDiv>
                                        <InputNumber
                                          step={0.01}
                                          defaultValue={
                                            to2Fix(
                                              geometryList[index]?.centerY
                                            ) || initRobot.geometry.centerY
                                          }
                                          onChange={(value: any) =>
                                            handleInputNumberChange(
                                              "centerY",
                                              field.name,
                                              value
                                            )
                                          }
                                        />
                                        <Tooltip title="Robot center y in meter">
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
                                            form_vehicle.resetFields([
                                              [
                                                "geometryItems",
                                                field.name,
                                                "centerY",
                                              ],
                                            ]);

                                            form_vehicle.setFieldsValue({
                                              geometryItems: {
                                                [field.name]: {
                                                  centerY:
                                                    to2Fix(
                                                      geometryList[index]
                                                        ?.centerY
                                                    ) ||
                                                    initRobot.geometry.centerY,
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

                                    {type == GEOMETRY_TYPE_CIRCULAR && (
                                      <Form.Item
                                        label="Radius"
                                        name={[field.name, "radius"]}
                                      >
                                        <HorizonDiv>
                                          <InputNumber
                                            step={0.01}
                                            defaultValue={
                                              to2Fix(
                                                geometryList[index]?.radius
                                              ) || initRobot.geometry.radius
                                            }
                                            onChange={(value: any) =>
                                              handleInputNumberChange(
                                                "radius",
                                                field.name,
                                                value
                                              )
                                            }
                                          />
                                          <Tooltip title="Robot radius in meter">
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
                                              form_vehicle.resetFields([
                                                [
                                                  "geometryItems",
                                                  field.name,
                                                  "radius",
                                                ],
                                              ]);

                                              form_vehicle.setFieldsValue({
                                                geometryItems: {
                                                  [field.name]: {
                                                    radius:
                                                      to2Fix(
                                                        geometryList[index]
                                                          ?.radius
                                                      ) ||
                                                      initRobot.geometry.radius,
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
                                    )}

                                    {type == GEOMETRY_TYPE_RECTANGULAR && (
                                      <>
                                        <Form.Item
                                          label="Length"
                                          name={[field.name, "length"]}
                                        >
                                          <HorizonDiv>
                                            <InputNumber
                                              step={0.01}
                                              defaultValue={
                                                to2Fix(
                                                  geometryList[index]?.length
                                                ) || initRobot.geometry.length
                                              }
                                              onChange={(value: any) =>
                                                handleInputNumberChange(
                                                  "length",
                                                  field.name,
                                                  value
                                                )
                                              }
                                            />
                                            <Tooltip title="Robot length y in meter">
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
                                                form_vehicle.resetFields([
                                                  [
                                                    "geometryItems",
                                                    field.name,
                                                    "length",
                                                  ],
                                                ]);

                                                form_vehicle.setFieldsValue({
                                                  geometryItems: {
                                                    [field.name]: {
                                                      length:
                                                        to2Fix(
                                                          geometryList[index]
                                                            ?.length
                                                        ) ||
                                                        initRobot.geometry
                                                          .length,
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
                                          label="Width"
                                          name={[field.name, "width"]}
                                        >
                                          <HorizonDiv>
                                            <InputNumber
                                              step={0.01}
                                              defaultValue={
                                                to2Fix(
                                                  geometryList[index]?.width
                                                ) || initRobot.geometry.width
                                              }
                                              onChange={(value: any) =>
                                                handleInputNumberChange(
                                                  "width",
                                                  field.name,
                                                  value
                                                )
                                              }
                                            />
                                            <Tooltip title="Robot width y">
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
                                  </>
                                );
                              }}
                            </Form.Item>
                          </>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </Form.List>
            </div>
            {/* Camera 폼 리스트 종료 */}
          </Space>
        </Form>
      )}
    </>
  );
}

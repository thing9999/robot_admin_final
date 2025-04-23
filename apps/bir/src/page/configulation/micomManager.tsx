import React, { useEffect, useState } from "react";
import {
  Space,
  message,
  Form,
  Input,
  Button,
  Tooltip,
  Card,
  Popconfirm,
} from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  UpOutlined,
  DownOutlined,
  InfoCircleTwoTone,
  CloseOutlined,
} from "@ant-design/icons";

import { MdHelp } from "react-icons/md";

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 20 },
};

export default function MicomManager() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  // 폼 제출 시 데이터 처리
  const onFinish = (values: any) => {
    console.log("Submitted Key-Value Pairs:", values.keyValuePairs);
  };

  // 행 이동 함수
  const moveItem = (
    fromIndex: number,
    toIndex: number,
    fields: any,
    move: any
  ) => {
    if (toIndex >= 0 && toIndex < fields.length) {
      move(fromIndex, toIndex);
    }
  };

  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
  const [collapsedModule, setCollapsedModule] = useState<{
    [key: string]: boolean;
  }>({});

  const onFormChange = () => {
    console.log("micomManager.onFormChange 실행");
    // const odomInfo = {};
    // dispatch(savedOdomStatus(odomInfo));

    // const focusInfo = {
    //   tab: "odometry",
    //   module: "wheel",
    //   index: 0,
    // };
    // dispatch(savedModuleStatus(focusInfo));
    // const robotInfo = JSON.parse(JSON.stringify(robotData));
    // const robotForm = form.getFieldsValue();
    // robotInfo.sensors.wheels = robotForm.wheelItems;
    // dispatch(savedModuleStatus(robotInfo));
  };

  useEffect(() => {
    // 최초 데이터를 store에 전달
    onFormChange();
  });

  // GEOMETRY 카드 토글 함수
  const toggleModuleCollapse = (fieldName: string) => {
    setCollapsedModule((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  // 초기값 세팅 (임시)
  const mycomManagerItems = {
    group1: [
      { key: "MICOM_CAN_EXTENDED", value: 0 },
      {
        key: "MICOM_YAML_PATH",
        value:
          "/ws/micom_ws/install/amr_micom_manager/share/amr_micom_manager/config",
      },
      { key: "MICOM_THREAD_PERIOD_MS", value: 5 },
      { key: "ROBOT_LOG_ONOFF_SEND", value: 0 },
      { key: "ROBOT_LOG_ONOFF_SENSOR_INFO", value: 0 },
      { key: "ROBOT_LOG_ONOFF_INFO", value: 1 },
      { key: "ROBOT_TYPE", value: 257 }, // 10진수네
      { key: "ROBOT_BETWEEN_WHEEL_DIST_M", value: 0.56421 },
    ],
    group2: [
      { key: "ROBOT_BATTERY_MAX", value: 57.4 },
      { key: "ROBOT_BATTERY_MIN", value: 42.0 },
      { key: "ROBOT_BATTERY_LOW", value: 1.0 },
      { key: "ROBOT_MAX_TVEL_MS", value: 10 },
      { key: "ROBOT_MAX_RVEL_DS", value: 50.0 },
      { key: "ROBOT_MAX_BACK_VEL_MS", value: 0.3 },
      { key: "ROBOT_TACC_MSS", value: 1.0 },
      { key: "ROBOT_TDEC_MSS", value: 1.0 },
    ],
    group3: [
      { key: "ROBOT_PUB_DIV_TF_ODOM", value: 2 },
      { key: "ROBOT_PUB_DIV_TF_ODOM_WHEEL", value: 2 },
      { key: "ROBOT_PUB_DIV_TF_WHEELLEFT", value: 100 },
      { key: "ROBOT_PUB_DIV_TF_WHEELRIGHT", value: 100 },
      { key: "ROBOT_PUB_DIV_LIFT_STATUS", value: 1000 },
      { key: "ROBOT_PUB_DIV_LIFT_SWITCH_STATUS", value: 1000 },
      { key: "ROBOT_PUB_DIV_BUMPER_STATUS", value: 500 },
      { key: "ROBOT_PUB_DIV_ROBOT_STATUS_NEW", value: 2000 },
      { key: "ROBOT_PUB_DIV_GET_ACC_DEC", value: 10 },
      { key: "ROBOT_PUB_DIV_BUMPER_REAR_IGNORE", value: 10 },
    ],
  };

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size="middle" style={{ display: "flex" }}>
        <div style={{ paddingLeft: "0px", color: "#ed2432" }}>
          <InfoCircleTwoTone twoToneColor="#ed2432" /> MycomManager
        </div>
        <Form
          form={form}
          name="micom_form_complex"
          onFinish={onFinish}
          autoComplete="off"
        >
          {/* MycomManager 폼 그룹 제목 시작 */}
          <div
            style={{
              padding: "5px 10px 5px 10px",
              border: "solid 0px #1677FF",
              background: "#1677FF",
              borderRadius: "8px 8px 0px 0px",
            }}
          >
            <span style={{ color: "#FFF" }}>ROS Parmameters </span>
            <Tooltip title="ROS Parmameters 설명">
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
          {/* MycomManager 폼 그룹 제목 종료 */}
          {/* MycomManager 폼 리스트 시작 */}
          <div>
            {/* MycomManager 폼 리스트 group1 시작 */}
            <Form.List name="group1" initialValue={mycomManagerItems.group1}>
              {(fields, { add, remove, move }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                    paddingBottom: "10px",
                  }}
                >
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
                        group1
                        {collapsedModule["group1"] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse("group1")}
                          />
                        ) : (
                          <UpOutlined
                            onClick={() => toggleModuleCollapse("group1")}
                          />
                        )}
                      </span>
                    }
                    key="1"
                    // extra={
                    //   <Popconfirm
                    //     title="삭제 하시겠습니까?"
                    //     okText="네"
                    //     cancelText="아니요"
                    //     onConfirm={() => remove(field.name)}
                    //   >
                    //     <CloseOutlined />
                    //   </Popconfirm>
                    // }
                  >
                    {!collapsedModule["group1"] && (
                      <>
                        {fields.map(({ key, name, ...restField }, index) => (
                          <Space
                            key={key}
                            style={{
                              display: "flex",
                            }}
                            align="baseline"
                          >
                            <Form.Item
                              {...restField}
                              name={[name, "key"]}
                              rules={[
                                { required: true, message: "Key를 입력하세요" },
                              ]}
                            >
                              <Input
                                placeholder="Key"
                                style={{ width: "30vh" }}
                              />
                            </Form.Item>
                            <Form.Item
                              {...restField}
                              name={[name, "value"]}
                              rules={[
                                {
                                  required: true,
                                  message: "Value를 입력하세요",
                                },
                              ]}
                            >
                              <Input
                                placeholder="Value"
                                style={{ width: "44vh" }}
                              />
                            </Form.Item>
                            <Space>
                              <UpOutlined
                                onClick={() =>
                                  moveItem(index, index - 1, fields, move)
                                }
                                style={{
                                  color: index === 0 ? "#d9d9d9" : "blue",
                                  cursor:
                                    index === 0 ? "not-allowed" : "pointer",
                                }}
                              />
                              <DownOutlined
                                onClick={() =>
                                  moveItem(index, index + 1, fields, move)
                                }
                                style={{
                                  color:
                                    index === fields.length - 1
                                      ? "#d9d9d9"
                                      : "blue",
                                  cursor:
                                    index === fields.length - 1
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              />
                              <MinusCircleOutlined
                                onClick={() => remove(name)}
                                style={{ color: "red" }}
                              />
                            </Space>
                          </Space>
                        ))}
                        <Form.Item>
                          <Button
                            type="dashed"
                            onClick={() => add()}
                            block
                            icon={<PlusOutlined />}
                          >
                            파라미터 추가
                          </Button>
                        </Form.Item>
                      </>
                    )}
                  </Card>
                </div>
              )}
            </Form.List>
            {/* MycomManager 폼 리스트 group1 종료 */}
            {/* MycomManager 폼 리스트 group2 시작 */}
            <Form.List name="group2" initialValue={mycomManagerItems.group2}>
              {(fields, { add, remove, move }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                    paddingBottom: "10px",
                  }}
                >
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
                        group2
                        {collapsedModule["group2"] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse("group2")}
                          />
                        ) : (
                          <UpOutlined
                            onClick={() => toggleModuleCollapse("group2")}
                          />
                        )}
                      </span>
                    }
                    key="1"
                    // extra={
                    //   <Popconfirm
                    //     title="삭제 하시겠습니까?"
                    //     okText="네"
                    //     cancelText="아니요"
                    //     onConfirm={() => remove(field.name)}
                    //   >
                    //     <CloseOutlined />
                    //   </Popconfirm>
                    // }
                  >
                    {!collapsedModule["group2"] && (
                      <>
                        {fields.map(({ key, name, ...restField }, index) => (
                          <Space
                            key={key}
                            style={{ display: "flex", marginBottom: 8 }}
                            align="baseline"
                          >
                            <Form.Item
                              {...restField}
                              name={[name, "key"]}
                              rules={[
                                { required: true, message: "Key를 입력하세요" },
                              ]}
                            >
                              <Input
                                placeholder="Key"
                                style={{ width: "30vh" }}
                              />
                            </Form.Item>
                            <Form.Item
                              {...restField}
                              name={[name, "value"]}
                              rules={[
                                {
                                  required: true,
                                  message: "Value를 입력하세요",
                                },
                              ]}
                            >
                              <Input
                                placeholder="Value"
                                style={{ width: "44vh" }}
                              />
                            </Form.Item>
                            <Space>
                              <UpOutlined
                                onClick={() =>
                                  moveItem(index, index - 1, fields, move)
                                }
                                style={{
                                  color: index === 0 ? "#d9d9d9" : "blue",
                                  cursor:
                                    index === 0 ? "not-allowed" : "pointer",
                                }}
                              />
                              <DownOutlined
                                onClick={() =>
                                  moveItem(index, index + 1, fields, move)
                                }
                                style={{
                                  color:
                                    index === fields.length - 1
                                      ? "#d9d9d9"
                                      : "blue",
                                  cursor:
                                    index === fields.length - 1
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              />
                              <MinusCircleOutlined
                                onClick={() => remove(name)}
                                style={{ color: "red" }}
                              />
                            </Space>
                          </Space>
                        ))}
                        <Form.Item>
                          <Button
                            type="dashed"
                            onClick={() => add()}
                            block
                            icon={<PlusOutlined />}
                          >
                            파라미터 추가
                          </Button>
                        </Form.Item>
                      </>
                    )}
                  </Card>
                </div>
              )}
            </Form.List>
            {/* MycomManager 폼 리스트 group2 종료 */}
            {/* MycomManager 폼 리스트 group3 시작 */}
            <Form.List name="group3" initialValue={mycomManagerItems.group3}>
              {(fields, { add, remove, move }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                    paddingBottom: "10px",
                  }}
                >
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
                        group3
                        {collapsedModule["group3"] ? (
                          <DownOutlined
                            onClick={() => toggleModuleCollapse("group3")}
                          />
                        ) : (
                          <UpOutlined
                            onClick={() => toggleModuleCollapse("group3")}
                          />
                        )}
                      </span>
                    }
                    key="1"
                    // extra={
                    //   <Popconfirm
                    //     title="삭제 하시겠습니까?"
                    //     okText="네"
                    //     cancelText="아니요"
                    //     onConfirm={() => remove(field.name)}
                    //   >
                    //     <CloseOutlined />
                    //   </Popconfirm>
                    // }
                  >
                    {!collapsedModule["group3"] && (
                      <>
                        {fields.map(({ key, name, ...restField }, index) => (
                          <Space
                            key={key}
                            style={{ display: "flex", marginBottom: 8 }}
                            align="baseline"
                          >
                            <Form.Item
                              {...restField}
                              name={[name, "key"]}
                              rules={[
                                { required: true, message: "Key를 입력하세요" },
                              ]}
                            >
                              <Input
                                placeholder="Key"
                                style={{ width: "30vh" }}
                              />
                            </Form.Item>
                            <Form.Item
                              {...restField}
                              name={[name, "value"]}
                              rules={[
                                {
                                  required: true,
                                  message: "Value를 입력하세요",
                                },
                              ]}
                            >
                              <Input
                                placeholder="Value"
                                style={{ width: "44vh" }}
                              />
                            </Form.Item>
                            <Space>
                              <UpOutlined
                                onClick={() =>
                                  moveItem(index, index - 1, fields, move)
                                }
                                style={{
                                  color: index === 0 ? "#d9d9d9" : "blue",
                                  cursor:
                                    index === 0 ? "not-allowed" : "pointer",
                                }}
                              />
                              <DownOutlined
                                onClick={() =>
                                  moveItem(index, index + 1, fields, move)
                                }
                                style={{
                                  color:
                                    index === fields.length - 1
                                      ? "#d9d9d9"
                                      : "blue",
                                  cursor:
                                    index === fields.length - 1
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              />
                              <MinusCircleOutlined
                                onClick={() => remove(name)}
                                style={{ color: "red" }}
                              />
                            </Space>
                          </Space>
                        ))}
                        <Form.Item>
                          <Button
                            type="dashed"
                            onClick={() => add()}
                            block
                            icon={<PlusOutlined />}
                          >
                            파라미터 추가
                          </Button>
                        </Form.Item>
                      </>
                    )}
                  </Card>
                </div>
              )}
            </Form.List>
            {/* MycomManager 폼 리스트 group3 종료 */}
          </div>
          {/* MycomManager 폼 리스트 종료 */}
        </Form>
      </Space>
    </>
  );
}

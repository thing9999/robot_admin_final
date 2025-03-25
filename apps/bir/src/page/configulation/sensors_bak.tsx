import React, { useRef, useState } from "react";
import {
  Space,
  Card,
  message,
  Tooltip,
  Form,
  Button,
  Input,
  Switch,
  Typography,
  InputNumber,
  Divider,
  Select,
  Tag,
} from "antd";
import {
  InfoCircleTwoTone,
  QuestionCircleTwoTone,
  PlusCircleTwoTone,
  CloseOutlined,
  CaretRightOutlined,
  MinusCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { InputRef } from "antd";

import { MdHelp } from "react-icons/md";
import styled from "styled-components";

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

// const { Text, Link } = Typography;

let index = 0;

export default function Sensors() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  const [items, setItems] = useState(["nanoScan3", "tim771s", "etc ..."]);
  const [name, setName] = useState("");
  const inputRef = useRef<InputRef>(null);

  const onNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const addItem = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    e.preventDefault();
    setItems([...items, name || `New item ${index++}`]);
    setName("");
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const success = () => {
    messageApi.open({
      type: "success",
      content: "요소가 추가 됩니다",
    });
  };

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
          initialValues={{ lidarItems: [{}], cameraItems: [{}] }} // 초기값에 cameraItems 추가
        >
          {/* Lidar 폼 제목 시작 */}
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
                      add(); // Form.List의 add 함수 호출
                    }}
                  />
                )}
              </Form.List>
            </span>
          </div>
          {/* Lidar 폼 제목 종료 */}
          {/* Lidar 폼 리스트 시작 */}
          <div>
            <Form.List name="lidarItems">
              {(fields, { add, remove }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                  }}
                >
                  {fields.map((field) => (
                    <Card
                      style={{ width: "100%" }}
                      size="small"
                      title={`lidar_ ${field.name + 1}`}
                      key={field.key}
                      extra={
                        <CloseOutlined
                          onClick={() => {
                            remove(field.name);
                          }}
                        />
                      }
                    >
                      <Form.Item label="Name" name={[field.name, "name"]}>
                        <HorizonDiv>
                          <Select
                            style={{ width: 300 }}
                            placeholder="custom dropdown render"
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
                            options={items.map((item) => ({
                              label: item,
                              value: item,
                            }))}
                          />
                          <Tooltip title="Lidar identifier, e.g. FRONT, BACK.">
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

                      <Form.Item label="Active" valuePropName="checked">
                        <HorizonDiv>
                          <Switch />
                          <Tooltip title="Only active sensors will be used by the system.">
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
                        label="Mounted Upside Down"
                        valuePropName="checked"
                      >
                        <HorizonDiv>
                          <Switch />
                          <Tooltip title="Is the sensor mounted upside down, meaning the head is pointing downwards?">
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

                      <div style={{ paddingBottom: "10px" }}>
                        {/* <Text keyboard>
                          <CaretRightOutlined />
                          Interface (Interface configuration for the sensor.)
                        </Text> */}
                        {/* <Tag color="#108ee9">
                          Interface : Interface configuration for the sensor.
                        </Tag> */}
                        <Tag icon={<MinusCircleOutlined />} color="default">
                          Interface : Interface configuration for the sensor.
                        </Tag>
                      </div>
                      <Form.Item label="IP Adress" name={[field.name, "ip"]}>
                        <HorizonDiv>
                          <Input style={{ width: "300px" }} />
                          <Tooltip title="IPv4 address of the target Lidar, e.g. 192.168.0.32. Make sure that the subnet of the Lidar can be reached with the network configuration.">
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

                      <Form.Item label="Port">
                        <HorizonDiv>
                          <InputNumber />
                          <Tooltip title="Port to connect to the Lidar with COLA. Typically 2122 for mS3, nS3, oS3 and 2111 for all other scanners.">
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

                      <Form.Item label="Receiver Ip" name={[field.name, "rip"]}>
                        <HorizonDiv>
                          <Input style={{ width: "300px" }} />
                          <Tooltip title="IP address of the computer on which lidarloc is running. Only needed if the receiver IP for mS3, nS3 or picoScan150 cannot be determined from the subnet settings. Particularly relevant in routed network setups, where the LiDAR and the device running LLS are in different subnets.">
                            <MdHelp
                              style={{
                                fontSize: "20px",
                                color: "#000",
                                verticalAlign: "middle",
                                paddingBottom: "2px",
                              }}
                            />
                          </Tooltip>
                          <Switch
                            checkedChildren="automatic"
                            unCheckedChildren="manual"
                            defaultChecked
                            style={{ width: "86px", marginLeft: "auto" }}
                          />
                        </HorizonDiv>
                      </Form.Item>

                      <Form.Item
                        label="Receiver Port"
                        name={[field.name, "rport"]}
                      >
                        <HorizonDiv>
                          <InputNumber />
                          <Tooltip title="For the MICS3, NANS3 and picoScan150 devices, an additional UDP receiver port is required. By default, a random port is selected. Specify a specific port if you wish to maintain the communication on a designated port.">
                            <MdHelp
                              style={{
                                fontSize: "20px",
                                color: "#000",
                                verticalAlign: "middle",
                                paddingBottom: "2px",
                              }}
                            />
                          </Tooltip>
                          <Switch
                            checkedChildren="automatic"
                            unCheckedChildren="manual"
                            defaultChecked
                            style={{ width: "86px", marginLeft: "auto" }}
                          />
                        </HorizonDiv>
                      </Form.Item>

                      <div style={{ paddingBottom: "10px" }}>
                        <Tag icon={<MinusCircleOutlined />} color="default">
                          Pose : Mounting pose of the sensor with respect to
                          vehicle center
                        </Tag>
                      </div>

                      <Form.Item label="X" name={[field.name, "poseX"]}>
                        <HorizonDiv>
                          <InputNumber />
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
                          <Button size="small" style={{ marginLeft: "auto" }}>
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                      <Form.Item label="Y" name={[field.name, "poseY"]}>
                        <HorizonDiv>
                          <InputNumber />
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
                          <Button size="small" style={{ marginLeft: "auto" }}>
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                      <Form.Item label="Yaw" name={[field.name, "poseYaw"]}>
                        <HorizonDiv>
                          <InputNumber />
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
                          <Button size="small" style={{ marginLeft: "auto" }}>
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                    </Card>
                  ))}

                  {/* <Button type="dashed" onClick={() => add()} block>
                    + Add Item
                  </Button> */}
                </div>
              )}
            </Form.List>
          </div>
          {/* Lidar 폼 리스트 종료 */}
          {/* Camera 폼 제목 시작 */}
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
                      add(); // Form.List의 add 함수 호출
                    }}
                  />
                )}
              </Form.List>
            </span>
          </div>
          {/* Camera 폼 제목 종료 */}
          {/* Camera 폼 리스트 시작 */}
          <div>
            <Form.List name="cameraItems">
              {(fields, { add, remove }) => (
                <div
                  style={{
                    display: "flex",
                    rowGap: 16,
                    flexDirection: "column",
                  }}
                >
                  {fields.map((field) => (
                    <Card
                      style={{ width: "100%" }}
                      size="small"
                      title={`camera_ ${field.name + 1}`}
                      key={field.key}
                      extra={
                        <CloseOutlined
                          onClick={() => {
                            remove(field.name);
                          }}
                        />
                      }
                    >
                      <Form.Item label="Name" name={[field.name, "name"]}>
                        <HorizonDiv>
                          <Input style={{ width: "300px" }} />
                          <Tooltip title="Lidar identifier, e.g. FRONT, BACK.">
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

                      <Form.Item label="Active" valuePropName="checked">
                        <HorizonDiv>
                          <Switch />
                          <Tooltip title="Only active sensors will be used by the system.">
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
                        label="Mounted Upside Down"
                        valuePropName="checked"
                      >
                        <HorizonDiv>
                          <Switch />
                          <Tooltip title="Is the sensor mounted upside down, meaning the head is pointing downwards?">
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

                      <div style={{ paddingBottom: "10px" }}>
                        {/* <Text keyboard>
                          <CaretRightOutlined />
                          Interface (Interface configuration for the sensor.)
                        </Text> */}
                        {/* <Tag color="#108ee9">
                          Interface : Interface configuration for the sensor.
                        </Tag> */}
                        <Tag icon={<MinusCircleOutlined />} color="default">
                          Interface : Interface configuration for the sensor.
                        </Tag>
                      </div>
                      <Form.Item label="IP Adress" name={[field.name, "ip"]}>
                        <HorizonDiv>
                          <Input style={{ width: "300px" }} />
                          <Tooltip title="IPv4 address of the target Lidar, e.g. 192.168.0.32. Make sure that the subnet of the Lidar can be reached with the network configuration.">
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

                      <Form.Item label="Port">
                        <HorizonDiv>
                          <InputNumber />
                          <Tooltip title="Port to connect to the Lidar with COLA. Typically 2122 for mS3, nS3, oS3 and 2111 for all other scanners.">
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

                      <Form.Item label="Receiver Ip" name={[field.name, "rip"]}>
                        <HorizonDiv>
                          <Input style={{ width: "300px" }} />
                          <Tooltip title="IP address of the computer on which lidarloc is running. Only needed if the receiver IP for mS3, nS3 or picoScan150 cannot be determined from the subnet settings. Particularly relevant in routed network setups, where the LiDAR and the device running LLS are in different subnets.">
                            <MdHelp
                              style={{
                                fontSize: "20px",
                                color: "#000",
                                verticalAlign: "middle",
                                paddingBottom: "2px",
                              }}
                            />
                          </Tooltip>
                          <Switch
                            checkedChildren="automatic"
                            unCheckedChildren="manual"
                            defaultChecked
                            style={{ width: "86px", marginLeft: "auto" }}
                          />
                        </HorizonDiv>
                      </Form.Item>

                      <Form.Item
                        label="Receiver Port"
                        name={[field.name, "rport"]}
                      >
                        <HorizonDiv>
                          <InputNumber />
                          <Tooltip title="For the MICS3, NANS3 and picoScan150 devices, an additional UDP receiver port is required. By default, a random port is selected. Specify a specific port if you wish to maintain the communication on a designated port.">
                            <MdHelp
                              style={{
                                fontSize: "20px",
                                color: "#000",
                                verticalAlign: "middle",
                                paddingBottom: "2px",
                              }}
                            />
                          </Tooltip>
                          <Switch
                            checkedChildren="automatic"
                            unCheckedChildren="manual"
                            defaultChecked
                            style={{ width: "86px", marginLeft: "auto" }}
                          />
                        </HorizonDiv>
                      </Form.Item>

                      <div style={{ paddingBottom: "10px" }}>
                        <Tag icon={<MinusCircleOutlined />} color="default">
                          Pose : Mounting pose of the sensor with respect to
                          vehicle center
                        </Tag>
                      </div>

                      <Form.Item label="X" name={[field.name, "poseX"]}>
                        <HorizonDiv>
                          <InputNumber />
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
                          <Button size="small" style={{ marginLeft: "auto" }}>
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                      <Form.Item label="Y" name={[field.name, "poseY"]}>
                        <HorizonDiv>
                          <InputNumber />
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
                          <Button size="small" style={{ marginLeft: "auto" }}>
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                      <Form.Item label="Yaw" name={[field.name, "poseYaw"]}>
                        <HorizonDiv>
                          <InputNumber />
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
                          <Button size="small" style={{ marginLeft: "auto" }}>
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                    </Card>
                  ))}

                  {/* <Button type="dashed" onClick={() => add()} block>
                    + Add Item
                  </Button> */}
                </div>
              )}
            </Form.List>
          </div>
          {/* Camera 폼 리스트 종료 */}
        </Form>
      </Space>
    </>
  );
}

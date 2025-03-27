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
  Popconfirm,
} from "antd";
import {
  InfoCircleTwoTone,
  QuestionCircleTwoTone,
  PlusCircleTwoTone,
  CloseOutlined,
  CaretRightOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  DownOutlined,
  UpOutlined,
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

  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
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

  // LiDAR 카드 토글 함수
  const toggleLidarCollapse = (fieldName: number) => {
    setCollapsedLidar((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  // Camera 카드 토글 함수
  const toggleCameraCollapse = (fieldName: number) => {
    setCollapsedCamera((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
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
                      title={
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          lidar_{field.name + 1}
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
                                defaultValue="nanoScan3"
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
                            name={[field.name, "tname"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="front_scan"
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
                            name={[field.name, "fid"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="front_scan"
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
                            name={[field.name, "rip"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="192.168.0.102"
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
                            <Tag icon={<MinusCircleOutlined />} color="default">
                              Pose : Mounting pose of the sensor with respect to
                              vehicle center
                            </Tag>
                          </div>

                          <Form.Item label="X" name={[field.name, "poseX"]}>
                            <HorizonDiv>
                              <InputNumber defaultValue="0.56" />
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
                              <InputNumber defaultValue="0.0" />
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
                              <InputNumber defaultValue="0.24" />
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
                          <Form.Item label="Yaw" name={[field.name, "poseYaw"]}>
                            <HorizonDiv>
                              <InputNumber defaultValue="0.0" />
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
                              <InputNumber defaultValue="0.0" />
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
                              <InputNumber defaultValue="0.0" />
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
                      title={
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          camera_{field.name + 1}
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
                            name={[field.name, "cname"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="head_camera"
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
                            name={[field.name, "fid"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="head_camera_link"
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
                            name={[field.name, "sno"]}
                          >
                            <HorizonDiv>
                              <Input
                                style={{ width: "300px" }}
                                value="317622074569"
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
                            <Tag icon={<MinusCircleOutlined />} color="default">
                              Pose : Mounting pose of the sensor with respect to
                              vehicle center
                            </Tag>
                          </div>

                          <Form.Item label="X" name={[field.name, "poseX"]}>
                            <HorizonDiv>
                              <InputNumber defaultValue="0.56" />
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
                              <InputNumber defaultValue="0.0" />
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
                              <InputNumber defaultValue="0.0" />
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
                          <Form.Item label="Yaw" name={[field.name, "poseYaw"]}>
                            <HorizonDiv>
                              <InputNumber defaultValue="0.0" />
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
                              <InputNumber defaultValue="0.25" />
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
                              <InputNumber defaultValue="0.0" />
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

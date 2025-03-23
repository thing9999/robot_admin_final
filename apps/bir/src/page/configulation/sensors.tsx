import React from "react";
import { Space, Card, message, Tooltip, Form, Button, Input } from "antd";
import {
  InfoCircleTwoTone,
  QuestionCircleTwoTone,
  PlusCircleTwoTone,
  CloseOutlined,
} from "@ant-design/icons";
import { MdHelp } from "react-icons/md";

export default function Sensors() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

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
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          form={form}
          name="dynamic_form_complex"
          style={{ maxWidth: 600 }}
          autoComplete="off"
          initialValues={{ items: [{}] }}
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
                      size="small"
                      title={`Item ${field.name + 1}`}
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
                        <Input />
                      </Form.Item>

                      {/* Nest Form.List */}
                      <Form.Item label="List">
                        <Form.List name={[field.name, "list"]}>
                          {(subFields, subOpt) => (
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                rowGap: 16,
                              }}
                            >
                              {subFields.map((subField) => (
                                <Space key={subField.key}>
                                  <Form.Item
                                    noStyle
                                    name={[subField.name, "first"]}
                                  >
                                    <Input placeholder="first" />
                                  </Form.Item>
                                  <Form.Item
                                    noStyle
                                    name={[subField.name, "second"]}
                                  >
                                    <Input placeholder="second" />
                                  </Form.Item>
                                  <CloseOutlined
                                    onClick={() => {
                                      subOpt.remove(subField.name);
                                    }}
                                  />
                                </Space>
                              ))}
                              <Button
                                type="dashed"
                                onClick={() => subOpt.add()}
                                block
                              >
                                + Add Sub Item
                              </Button>
                            </div>
                          )}
                        </Form.List>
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
        </Form>
      </Space>
    </>
  );
}

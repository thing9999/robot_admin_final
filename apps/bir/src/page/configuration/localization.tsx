import React, { useEffect, useLayoutEffect, useState } from "react";

import {
  Space,
  message,
  Form,
  Input,
  Button,
  Tooltip,
  Card,
  Popconfirm,
  Select,
  Spin,
} from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  UpOutlined,
  DownOutlined,
  InfoCircleTwoTone,
  CloseOutlined,
  CheckOutlined,
  CloudDownloadOutlined,
} from "@ant-design/icons";
import styled from "styled-components";

import { readConfig, writeConfig, fileDownload } from "../../api/api";

import { MdHelp } from "react-icons/md";

import { convertToObject } from "../../utils/common";

const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 24 },
};

const HorizonDiv = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  justify-content: space-between;
`;

export default function Localization() {
  const [messageApi, contextHolder] = message.useMessage();
  const [form_localization] = Form.useForm();
  const [localInfo, setLocalInfo] = useState<any>({});

  const YAML_NAME = "localization.yaml";

  // 폼 제출 시 데이터 처리
  const onFinish = (items: any) => {
    saveConfig(items);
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

  // yaml 저장
  const saveConfig = async (items: any) => {
    try {
      const data = {
        SLAM: { TYPE: items.TYPE },
        aslam: { ros__parameters: convertToObject(items.aslam) },
        ez_slam: { ros__parameters: convertToObject(items.ez_slam) },
      };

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

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(true);

  // 초기값
  const initData = {
    TYPE: "ASLAM",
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
    console.log(
      "lcoalINfo :::::::::::::::: ",
      form_localization.getFieldsValue()
    );
    // setLocalInfo(form_localization.getFieldsValue());
  };

  const typeItems = ["ASLAM", "Ez-SLAM"];

  // 토글 함수
  const toggleModuleCollapse = (fieldName: string) => {
    setCollapsedModule((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const readConfigLn = async () => {
    setIsLoading(true);
    try {
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );
      if (response.success) {
        const data = response.data;

        // SLAM.TYPE을 type 필드에 설정
        const typeValue = data?.SLAM?.TYPE;

        // aslam.ros__parameters를 aslam에 맵핑
        const aslamParams = data?.aslam?.ros__parameters
          ? Object.entries(data.aslam.ros__parameters).map(([key, value]) => ({
              key,
              value: Array.isArray(value)
                ? JSON.stringify(value)
                : String(value), // 배열은 JSON 문자열로 변환
            }))
          : [];

        // ez_slam은 null이므로 ez_slam에 맵핑
        const ezSlamParams = data?.ez_slam?.ros__parameters
          ? Object.entries(data.ez_slam.ros__parameters).map(
              ([key, value]) => ({
                key,
                value: Array.isArray(value)
                  ? JSON.stringify(value)
                  : String(value),
              })
            )
          : [];
        // 폼 필드 설정
        form_localization.setFieldsValue({
          TYPE: typeValue,
          aslam: aslamParams,
          ez_slam: ezSlamParams,
        });

        setLocalInfo({ TYPE: typeValue });

        // 상태 업데이트 (필요 시)
        // setAslamItems(aslamParams);
        // setEzSlamItems(ezSlamParams);
      } else {
        messageApi.warning("robot.yaml 파일이 비어 있습니다");
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
      messageApi.error(String(error));
    } finally {
      setIsLoading(false);
    }
  };

  useLayoutEffect(() => {
    readConfigLn();
  }, []);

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
          form={form_localization}
          name="localization_form_complex"
          onFinish={onFinish}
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
                <InfoCircleTwoTone twoToneColor="#ed2432" /> Localization 기능
                관련 Parameter를 설정합니다
              </div>
              <div>
                <Popconfirm
                  title="적용 하시겠습니까?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() => form_localization.submit()} // Popconfirm 확인 시 폼 제출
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

            {/* Localization Info 폼 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
              }}
            >
              <span style={{ color: "#FFF" }}>SLAM Global Setting </span>
              <Tooltip title="SLAM Global Setting">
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
            {/*Localization 폼 제목 종료 */}
            {/* Localization Info 폼 시작 */}
            <div>
              <div
                style={{
                  display: "flex",
                  rowGap: 16,
                  flexDirection: "column",
                }}
              >
                <Card style={{ width: "100%" }} size="small">
                  <Form.Item label="Type" name="TYPE">
                    <HorizonDiv>
                      <Select
                        style={{ width: 300 }}
                        placeholder="SLAM Type"
                        options={typeItems.map((item) => ({
                          label: item,
                          value: item,
                        }))}
                        defaultValue={localInfo.TYPE}
                        onChange={(value) => {
                          form_localization.setFieldsValue({ TYPE: value });
                          // onFormChange();
                        }}
                      />
                      <Tooltip title="SLAM package selection">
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
            {/* Localization Info 폼 종료 */}
            {/* localization 폼 그룹 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
                marginTop: "16px",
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
            {/* localization 폼 그룹 제목 종료 */}
            {/* localization 폼 리스트 시작 */}
            <div>
              {/* localization 폼 리스트 aslam 시작 */}
              <Form.List name="aslam">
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
                          ASLAM
                          {collapsedModule["aslam"] ? (
                            <DownOutlined
                              onClick={() => toggleModuleCollapse("aslam")}
                            />
                          ) : (
                            <UpOutlined
                              onClick={() => toggleModuleCollapse("aslam")}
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
                      {!collapsedModule["aslam"] && (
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
                                  {
                                    required: true,
                                    message: "Key를 입력하세요",
                                  },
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
              {/* localization 폼 리스트 aslam 종료 */}
              {/* localization 폼 리스트 ez_slam 시작 */}
              <Form.List name="ez_slam">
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
                          Ez-SLAM
                          {collapsedModule["ez_slam"] ? (
                            <DownOutlined
                              onClick={() => toggleModuleCollapse("ez_slam")}
                            />
                          ) : (
                            <UpOutlined
                              onClick={() => toggleModuleCollapse("ez_slam")}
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
                      {!collapsedModule["ez_slam"] && (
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
                                  {
                                    required: true,
                                    message: "Key를 입력하세요",
                                  },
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
              {/* localization 폼 리스트 ez_slam 종료 */}
            </div>
            {/* localization 폼 리스트 종료 */}
          </Space>
        </Form>
      )}
    </>
  );
}

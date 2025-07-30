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
  InputNumber,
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
  PlusCircleTwoTone,
  PlusCircleFilled,
  PlusCircleOutlined,
  DeleteFilled,
} from "@ant-design/icons";
import styled from "styled-components";

import {
  readConfig,
  writeConfig,
  fileDownload,
  getDatFiles,
  writeEnv,
  deleteFolder,
} from "../../api/api";

import { MdHelp } from "react-icons/md";

import { convertToObject, arrayToString } from "../../utils/common";

const layout = {
  labelCol: { span: 6 },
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
  const [originLocalInfo, setOriginLocalInfo] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  // 각 카드의 열림/닫힘 상태를 관리하는 상태 추가
  const [collapsedModule, setCollapsedModule] = useState<{
    [key: string]: boolean;
  }>({});
  const [mapItems, setMapItems] = useState<any[]>([]); // mapItems를 상태로 관리
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const YAML_NAME = "localization.yaml";

  // env 파일명
  const ENV_NAME = "navi_container.env";

  const initData = {
    max_buffer_size: 100,
    observation_sources: [],
    lidar: {
      topic: "/scan",
      is_major: true,
      sensor_min_range: 1.0,
      sensor_max_range: 30.0,
    },
    camera: {
      topic: "/camera/color/image_raw",
      info_topic: "/camera/color/camera_info",
      frame_id: "camera_color_optical_frame",
      sensor_min_range: 1.0,
      sensor_max_range: 30.0,
      use_camera_info: true,
      d: [0.0, 0.0, 0.0, 0.0, 0.0],
      k: [1023.62678, 0.0, 424.0, 0.0, 1023.62678, 240.0, 0.0, 0.0, 1.0],
    },
    imu: {
      topic: "/camera/camera/imu",
    },
  };

  // 폼 제출 시 데이터 처리
  const onFinish = (items: any) => {
    console.log("onFinish.items ::::: ", items);
    saveConfig(items);
  };

  // 공통 항목 업데이트 함수
  const handleItemChange = (
    listName: string,
    fieldName: string,
    value: any,
    index: number
  ) => {
    const ezSlam = form_localization.getFieldValue("ez_slam") || {};
    const updatedItems = [...(ezSlam[listName] || [])];
    updatedItems[index] = {
      ...updatedItems[index],
      [fieldName]: value,
    };
    form_localization.setFieldsValue({
      ez_slam: {
        ...ezSlam,
        [listName]: updatedItems,
      },
    });
    onFormChange();
  };

  // 초기화 함수
  const handleItemReset = (
    listName: string, // "lidarItems" | "cameraItems" | "imuItems",
    fieldName: string,
    index: any,
    initialValue: any
  ) => {
    handleItemChange(listName, fieldName, initialValue, index);
    messageApi.success(`${fieldName}이(가) 초기화되었습니다.`);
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
      const ezSlam = items.ez_slam || {};
      const data = {
        SLAM: { TYPE: items.TYPE || "Ez-SLAM", MAP: items.MAP || "" },
        aslam: { ros__parameters: convertToObject(items.aslam || []) },
        ez_slam: {
          ros__parameters: {
            observation_dispatcher: {
              max_buffer_size:
                ezSlam.max_buffer_size || initData.max_buffer_size,
              observation_sources: ezSlam.observation_sources || [],
              observation_options: {
                LIDAR: {
                  sources: ezSlam.lidar_sources || [],
                  ...(ezSlam.lidarItems || []).reduce(
                    (acc: any, item: any, index: number) => ({
                      ...acc,
                      [`lidar${index + 1}`]: {
                        topic: item.topic || initData.lidar.topic,
                        is_major: item.is_major ?? initData.lidar.is_major,
                        sensor_min_range:
                          item.sensor_min_range ??
                          initData.lidar.sensor_min_range,
                        sensor_max_range:
                          item.sensor_max_range ??
                          initData.lidar.sensor_max_range,
                      },
                    }),
                    {}
                  ),
                },
                IMAGE: {
                  sources: ezSlam.camera_sources || [],
                  ...(ezSlam.cameraItems || []).reduce(
                    (acc: any, item: any, index: number) => ({
                      ...acc,
                      [`camera${index + 1}`]: {
                        topic: item.topic || initData.camera.topic,
                        info_topic:
                          item.info_topic || initData.camera.info_topic,
                        frame_id: item.frame_id || initData.camera.frame_id,
                        sensor_min_range:
                          item.sensor_min_range ??
                          initData.camera.sensor_min_range,
                        sensor_max_range:
                          item.sensor_max_range ??
                          initData.camera.sensor_max_range,
                        use_camera_info:
                          item.use_camera_info ??
                          initData.camera.use_camera_info,
                        d: item.d || initData.camera.d,
                        k: item.k || initData.camera.k,
                      },
                    }),
                    {}
                  ),
                },
                IMU: {
                  sources: ezSlam.imu_sources || [],
                  ...(ezSlam.imuItems || []).reduce(
                    (acc: any, item: any, index: number) => ({
                      ...acc,
                      [`imu${index + 1}`]: {
                        topic: item.topic || initData.imu.topic,
                      },
                    }),
                    {}
                  ),
                },
              },
            },
          },
        },
      };

      // env 파일 등록
      const mapInfo = data.SLAM.MAP;
      const [mapDir, mapName] = mapInfo.split("/"); // "/" 기준으로 분리하여 첫 번째와 두 번째 값 추출
      await writeEnv(import.meta.env.VITE_DEVICE_ENV_PATH, ENV_NAME, {
        SLAM_TYPE: data.SLAM.TYPE || "",
        MAP_DIR: mapDir || "",
        MAP_NANE: mapName || "",
      });

      // yaml 파일 등록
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
      console.error("Error saving config:", error);
      messageApi.error(`설정 저장 중 오류 발생: ${error}`);
    }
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

  const onFormChange = () => {
    console.log(
      "lcoalINfo :::::::::::::::: ",
      form_localization.getFieldsValue()
    );
    setLocalInfo(form_localization.getFieldsValue());
  };

  // handleChange 함수 추가
  const handleChange = (value: string[], fieldName: string) => {
    form_localization.setFieldsValue({
      ez_slam: {
        ...form_localization.getFieldValue("ez_slam"),
        [fieldName]: value, // 동적으로 필드 이름(lidar_sources, camera_sources, imu_sources)에 값 설정
      },
    });
    onFormChange(); // 폼 데이터 변경 시 상태 업데이트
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
      const res = await getDatFiles();
      setMapItems(res.data.mapPath); // mapItems를 상태로 업데이트
      const response = await readConfig(
        import.meta.env.VITE_DEVICE_CONFIG_PATH,
        YAML_NAME
      );
      if (response.success) {
        const data = response.data;

        // SLAM.TYPE을 type 필드에 설정
        const typeValue = data?.SLAM?.TYPE;

        // SLAM.MAP을 map 필드에 설정
        const mapValue = data?.SLAM?.MAP;

        // aslam.ros__parameters를 aslam에 맵핑
        const aslamParams = data?.aslam?.ros__parameters
          ? Object.entries(data.aslam.ros__parameters).map(([key, value]) => ({
              key,
              value: arrayToString(value),
            }))
          : [];

        // "lidar" 뒤에 숫자가 오는 키만 추출
        const lidarData =
          data?.ez_slam?.ros__parameters?.observation_dispatcher
            .observation_options.LIDAR;
        const lidarArray = Object.keys(lidarData)
          .filter((key) => /^lidar\d+$/.test(key))
          .map((key) => ({
            topic: lidarData[key].topic,
            is_major: lidarData[key].is_major,
            sensor_min_range: lidarData[key].sensor_min_range,
            sensor_max_range: lidarData[key].sensor_max_range,
          }));

        // "camera" 뒤에 숫자가 오는 키만 추출
        const cameraData =
          data?.ez_slam?.ros__parameters?.observation_dispatcher
            .observation_options.IMAGE;
        const cameraArray = Object.keys(cameraData)
          .filter((key) => /^camera\d+$/.test(key))
          .map((key) => ({
            topic: cameraData[key].topic,
            info_topic: cameraData[key].info_topic,
            frame_id: cameraData[key].frame_id,
            sensor_min_range: cameraData[key].sensor_min_range,
            sensor_max_range: cameraData[key].sensor_max_range,
            use_camera_info: cameraData[key].use_camera_info,
            d: cameraData[key].d,
            k: cameraData[key].k,
          }));

        // "imu" 뒤에 숫자가 오는 키만 추출
        const imuData =
          data?.ez_slam?.ros__parameters?.observation_dispatcher
            .observation_options.IMU;
        const imuArray = Object.keys(imuData)
          .filter((key) => /^imu\d+$/.test(key))
          .map((key) => ({
            topic: imuData[key].topic,
          }));

        const ezSlamParams = {
          max_buffer_size:
            data?.ez_slam?.ros__parameters?.observation_dispatcher
              .max_buffer_size,
          observation_sources:
            data?.ez_slam?.ros__parameters?.observation_dispatcher
              .observation_sources,
          lidar_sources:
            data.ez_slam.ros__parameters.observation_dispatcher
              .observation_options?.LIDAR?.sources,
          lidarItems: lidarArray,
          camera_sources:
            data.ez_slam.ros__parameters.observation_dispatcher
              .observation_options?.IMAGE?.sources,
          cameraItems: cameraArray,
          imu_sources:
            data.ez_slam.ros__parameters.observation_dispatcher
              .observation_options?.IMU?.sources,
          imuItems: imuArray,
        };

        const formValues = {
          TYPE: typeValue,
          MAP: mapValue,
          aslam: aslamParams,
          ez_slam: ezSlamParams,
        };

        // 폼 필드 설정
        form_localization.setFieldsValue(formValues);

        setLocalInfo(formValues);
        setOriginLocalInfo(formValues);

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
          // onValuesChange={onFormChange}/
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
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <Select
                          style={{ width: 400 }}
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
                        {/* <Button size="small" style={{ marginLeft: "auto" }}>
                        초기화
                      </Button> */}
                      </div>
                    </HorizonDiv>
                  </Form.Item>

                  {mapItems.length > 0 && (
                    <Form.Item label="Map" name="MAP">
                      <HorizonDiv>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <Select
                            style={{ width: 400 }}
                            placeholder="SLAM Map"
                            optionLabelProp="value" // 선택된 항목은 value(단순 문자열)로 표시
                            onDropdownVisibleChange={(open) => {
                              setIsDropdownOpen(open); // 드롭다운 열림/닫힘 상태 업데이트
                            }}
                            options={mapItems.map((item) => ({
                              label: (
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    width: "100%",
                                    paddingRight: isDropdownOpen
                                      ? "24px"
                                      : "0px",
                                  }}
                                >
                                  <span
                                    style={{
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      maxWidth: "calc(100% - 40px)", // 아이콘 공간 확보
                                    }}
                                  >
                                    {item}
                                  </span>
                                  {isDropdownOpen && (
                                    <Popconfirm
                                      title="삭제 하시겠습니까?"
                                      okText="삭제"
                                      cancelText="취소"
                                      onConfirm={async () => {
                                        try {
                                          const [folderName] = item.split("/");
                                          if (!folderName) {
                                            messageApi.error(
                                              "유효한 폴더명이 없습니다."
                                            );
                                            return;
                                          }
                                          const path = `${
                                            import.meta.env.VITE_MAP_DAT_PATH
                                          }/${folderName}`;
                                          const response = await deleteFolder(
                                            path
                                          );
                                          if (response.success) {
                                            const res = await getDatFiles();
                                            messageApi.success(
                                              response.message
                                            );
                                            setMapItems(res.data.mapPath);
                                            // readConfigLn 호출 전에 localInfo 초기화 방지
                                            await readConfigLn();
                                          } else {
                                            messageApi.warning(
                                              response.message ||
                                                "폴더 삭제에 실패했습니다."
                                            );
                                          }
                                        } catch (error) {
                                          console.error(
                                            "폴더 삭제 중 오류 발생:",
                                            error
                                          );
                                          messageApi.error(
                                            `폴더 삭제 중 오류 발생: ${error}`
                                          );
                                        }
                                      }}
                                    >
                                      <DeleteFilled
                                        style={{
                                          fontSize: "16px",
                                          color: "#ED247A",
                                          cursor: "pointer",
                                          position: "absolute",
                                          right: "8px", // 오른쪽 고정
                                          top: "50%",
                                          transform: "translateY(-50%)", // 세로 중앙 정렬
                                        }}
                                      />
                                    </Popconfirm>
                                  )}
                                </div>
                              ),
                              value: item,
                            }))}
                            defaultValue={localInfo.MAP}
                            onChange={(value) => {
                              form_localization.setFieldsValue({ MAP: value });
                              setIsDropdownOpen(false);
                              onFormChange();
                            }}
                            open={isDropdownOpen}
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
                        </div>
                      </HorizonDiv>
                    </Form.Item>
                  )}
                </Card>
              </div>
            </div>
            {/* Localization Info 폼 종료 */}
            {/* ASLAM 폼 그룹 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
                marginTop: "16px",
              }}
            >
              <span style={{ color: "#FFF" }}>ASLAM </span>
              <Tooltip title="ASLAM 설명">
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
            {/* ASLAM 폼 그룹 제목 종료 */}
            {/* ASLAM 폼 리스트 시작 */}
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
                          ROS Parmameters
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
            </div>
            {/* ASLAM 폼 리스트 종료 */}
            {/* Ez-SLAM 폼 그룹 제목 시작 */}
            <div
              style={{
                padding: "5px 10px 5px 10px",
                border: "solid 0px #1677FF",
                background: "#1677FF",
                borderRadius: "8px 8px 0px 0px",
                marginTop: "16px",
              }}
            >
              <span style={{ color: "#FFF" }}>Ez-SLAM </span>
              <Tooltip title="Ez-SLAM 설명">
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
            {/* Ez-SLAM 폼 그룹 제목 종료 */}
            {/* Ez-SLAM 폼 리스트 시작 */}
            <div>
              {/* localization 폼 리스트 ez_slam 시작 */}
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
                      ROS parameters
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
                      <Form.Item
                        label="MAX BUFFER SIZE"
                        name={["ez_slam", "max_buffer_size"]}
                        // rules={[{ required: true, message: "Max Buffer Size를 입력하세요" }]} // 유효성 검사 추가 (옵션)
                      >
                        <HorizonDiv>
                          <InputNumber
                            step={1}
                            defaultValue={
                              originLocalInfo.ez_slam?.max_buffer_size
                            }
                            onChange={(value) => {
                              form_localization.setFieldsValue({
                                ez_slam: {
                                  ...form_localization.getFieldValue("ez_slam"),
                                  max_buffer_size: value,
                                },
                              });
                              onFormChange(); // 폼 데이터 변경 시 상태 업데이트
                            }}
                          />
                          <Tooltip title="MAX BUFFER SIZE">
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
                              form_localization.resetFields([
                                ["ez_slam", "max_buffer_size"],
                              ]);
                              form_localization.setFieldsValue({
                                ez_slam: {
                                  max_buffer_size:
                                    originLocalInfo.ez_slam?.max_buffer_size ||
                                    initData.max_buffer_size,
                                },
                              });
                              onFormChange();
                            }}
                          >
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                      <Form.Item
                        label="OBSERVATION SOURCES"
                        name={["ez_slam", "observation_sources"]}
                        // rules={[{ required: true, message: "Max Buffer Size를 입력하세요" }]} // 유효성 검사 추가 (옵션)
                      >
                        <HorizonDiv>
                          <Input
                            style={{ width: "300px" }}
                            defaultValue={arrayToString(
                              originLocalInfo.ez_slam?.observation_sources
                            )}
                          />
                          <Tooltip title="OBSERVATION SOURCES">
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
                              form_localization.resetFields([
                                ["ez_slam", "observation_sources"],
                              ]);
                              form_localization.setFieldsValue({
                                ez_slam: {
                                  observation_sources:
                                    arrayToString(
                                      originLocalInfo.ez_slam
                                        ?.observation_sources
                                    ) || initData.observation_sources,
                                },
                              });
                              onFormChange();
                            }}
                          >
                            초기화
                          </Button>
                        </HorizonDiv>
                      </Form.Item>
                      {/* lidarItems 폼 제목 */}
                      <div
                        style={{
                          padding: "5px 10px 5px 10px",
                          border: "solid 0px #607D8B",
                          background: "#607D8B",
                          borderRadius: "8px 8px 0px 0px",
                          marginTop: "16px",
                        }}
                      >
                        <span style={{ color: "#FFF" }}>LiDARs </span>
                        <Tooltip title="List of lidar sensors on the localization.">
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
                          <Form.List name={["ez_slam", "lidarItems"]}>
                            {(fields, { add }) => (
                              <PlusCircleOutlined
                                style={{ fontSize: "20px", color: "#FFF" }}
                                onClick={() => {
                                  if (fields.length >= 4) {
                                    messageApi.warning(
                                      "최대 4개의 LiDAR만 추가할 수 있습니다."
                                    );
                                    return;
                                  }
                                  add({
                                    topic: initData.lidar.topic,
                                    is_major: initData.lidar.is_major,
                                    sensor_min_range:
                                      initData.lidar.sensor_min_range,
                                    sensor_max_range:
                                      initData.lidar.sensor_max_range,
                                  });
                                  const ezSlam =
                                    form_localization.getFieldValue(
                                      "ez_slam"
                                    ) || {};
                                  form_localization.setFieldsValue({
                                    ez_slam: {
                                      ...ezSlam,
                                      lidarItems: [
                                        ...(ezSlam.lidarItems || []),
                                        // initData.lidar,
                                      ],
                                    },
                                  });
                                  setLocalInfo((prev: any) => ({
                                    ...prev,
                                    ez_slam: {
                                      ...ezSlam,
                                      lidarItems: [
                                        ...(ezSlam.lidarItems || []),
                                        // initData.lidar,
                                      ],
                                    },
                                  }));
                                  messageApi.success("LiDAR가 추가되었습니다.");
                                }}
                              />
                            )}
                          </Form.List>
                        </span>
                      </div>
                      {/* lidar 폼 리스트 */}
                      {/* lidar 폼 리스트 */}
                      <div>
                        <div style={{ marginTop: "20px" }}>
                          <Form.Item
                            label="SOURCES"
                            name={["ez_slam", "lidar_sources"]}
                          >
                            <Select
                              mode="multiple"
                              size="middle"
                              placeholder="Please select"
                              onChange={(value) =>
                                handleChange(value, "lidar_sources")
                              } // 필드 이름 전달
                              style={{ width: "300px" }}
                              options={
                                form_localization
                                  .getFieldValue(["ez_slam", "lidarItems"])
                                  ?.map((_: any, index: number) => ({
                                    label: `lidar${index + 1}`,
                                    value: `lidar${index + 1}`,
                                  })) || []
                              }
                            />
                          </Form.Item>
                        </div>
                        <Form.List name={["ez_slam", "lidarItems"]}>
                          {(fields, { add, remove }) => (
                            <div
                              style={{
                                display: "flex",
                                rowGap: 16,
                                flexDirection: "column",
                              }}
                            >
                              {/* LiDAR 항목 리스트 렌더링 */}
                              {fields.map(
                                ({ key, name, ...restField }, index) => (
                                  <Card
                                    key={key}
                                    size="small"
                                    title={
                                      <span
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                        }}
                                      >
                                        lidar{name + 1}
                                        {collapsedModule[`lidar_${name}`] ? (
                                          <DownOutlined
                                            onClick={() =>
                                              toggleModuleCollapse(
                                                `lidar_${name}`
                                              )
                                            }
                                          />
                                        ) : (
                                          <UpOutlined
                                            onClick={() =>
                                              toggleModuleCollapse(
                                                `lidar_${name}`
                                              )
                                            }
                                          />
                                        )}
                                      </span>
                                    }
                                    extra={
                                      <Popconfirm
                                        title="삭제 하시겠습니까?"
                                        okText="네"
                                        cancelText="아니요"
                                        onConfirm={() => remove(name)}
                                      >
                                        <CloseOutlined />
                                      </Popconfirm>
                                    }
                                  >
                                    {!collapsedModule[`lidar_${name}`] && (
                                      <>
                                        <Form.Item
                                          label="TOPIC"
                                          name={[name, "topic"]}
                                          // rules={[{ required: true, message: "Max Buffer Size를 입력하세요" }]} // 유효성 검사 추가 (옵션)
                                        >
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .lidarItems[index]?.topic
                                              }
                                            />
                                            <Tooltip title="TOPIC">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "lidarItems",
                                                    name,
                                                    "topic",
                                                  ],
                                                ]);

                                                form_localization.setFieldsValue(
                                                  {
                                                    lidarItems: {
                                                      [name]: {
                                                        topic:
                                                          originLocalInfo
                                                            .ez_slam.lidarItems[
                                                            index
                                                          ].topic ||
                                                          initData.lidar.topic,
                                                      },
                                                    },
                                                  }
                                                );

                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="IS MAJOR"
                                          name={[name, "is_major"]}
                                          // rules={[{ required: true, message: "Max Buffer Size를 입력하세요" }]} // 유효성 검사 추가 (옵션)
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
                                                style={{ width: "300px" }}
                                                defaultValue={
                                                  localInfo.ez_slam.lidarItems[
                                                    index
                                                  ].is_major
                                                }
                                                onChange={(value) =>
                                                  handleItemChange(
                                                    "lidarItems",
                                                    "is_major",
                                                    value,
                                                    index
                                                  )
                                                }
                                                options={[
                                                  {
                                                    value: true,
                                                    label: "True",
                                                  },
                                                  {
                                                    value: false,
                                                    label: "False",
                                                  },
                                                ]}
                                              />
                                              <Tooltip title="IS MAJOR">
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
                                          label="SENSOR MIN RANGE"
                                          name={[name, "sensor_min_range"]}
                                        >
                                          <HorizonDiv>
                                            <InputNumber
                                              step={0.1}
                                              onChange={(value) => {
                                                const ezSlam =
                                                  form_localization.getFieldValue(
                                                    "ez_slam"
                                                  ) || {};
                                                const updatedLidarItems = [
                                                  ...(ezSlam.lidarItems || []),
                                                ];
                                                updatedLidarItems[index] = {
                                                  ...updatedLidarItems[index],
                                                  sensor_min_range: value,
                                                };
                                                form_localization.setFieldsValue(
                                                  {
                                                    ez_slam: {
                                                      ...ezSlam,
                                                      lidarItems:
                                                        updatedLidarItems,
                                                    },
                                                  }
                                                );
                                                onFormChange(); // 폼 데이터 변경 시 상태 업데이트
                                              }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .lidarItems[index]
                                                  ?.sensor_min_range
                                              }
                                            />
                                            <Tooltip title="SENSOR MIN RANGE">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "lidarItems",
                                                    name,
                                                    "sensor_min_range",
                                                  ],
                                                ]);

                                                form_localization.setFieldsValue(
                                                  {
                                                    lidarItems: {
                                                      [name]: {
                                                        sensor_min_range:
                                                          originLocalInfo
                                                            .ez_slam.lidarItems[
                                                            index
                                                          ].sensor_min_range ||
                                                          initData.lidar
                                                            .sensor_min_range,
                                                      },
                                                    },
                                                  }
                                                );

                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="SENSOR MAX RANGE"
                                          name={[name, "sensor_max_range"]}
                                        >
                                          <HorizonDiv>
                                            <InputNumber
                                              step={0.1}
                                              onChange={(value) => {
                                                const ezSlam =
                                                  form_localization.getFieldValue(
                                                    "ez_slam"
                                                  ) || {};
                                                const updatedLidarItems = [
                                                  ...(ezSlam.lidarItems || []),
                                                ];
                                                updatedLidarItems[index] = {
                                                  ...updatedLidarItems[index],
                                                  sensor_max_range: value,
                                                };
                                                form_localization.setFieldsValue(
                                                  {
                                                    ez_slam: {
                                                      ...ezSlam,
                                                      lidarItems:
                                                        updatedLidarItems,
                                                    },
                                                  }
                                                );
                                                onFormChange(); // 폼 데이터 변경 시 상태 업데이트
                                              }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .lidarItems[index]
                                                  ?.sensor_max_range
                                              }
                                            />
                                            <Tooltip title="SENSOR MAX RANGE">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "lidarItems",
                                                    name,
                                                    "sensor_max_range",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    lidarItems: {
                                                      [name]: {
                                                        sensor_max_range:
                                                          originLocalInfo
                                                            .ez_slam.lidarItems[
                                                            index
                                                          ].sensor_max_range ||
                                                          initData.lidar
                                                            .sensor_max_range,
                                                      },
                                                    },
                                                  }
                                                );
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
                                )
                              )}
                            </div>
                          )}
                        </Form.List>
                      </div>

                      {/* Camera 폼 제목 */}
                      <div
                        style={{
                          padding: "5px 10px 5px 10px",
                          border: "solid 0px #607D8B",
                          background: "#607D8B",
                          borderRadius: "8px 8px 0px 0px",
                          marginTop: "16px",
                        }}
                      >
                        <span style={{ color: "#FFF" }}>CaMERAs </span>
                        <Tooltip title="List of camera sensors on the localization.">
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
                          <Form.List name={["ez_slam", "cameraItems"]}>
                            {(fields, { add }) => (
                              <PlusCircleOutlined
                                style={{ fontSize: "20px", color: "#FFF" }}
                                onClick={() => {
                                  if (fields.length >= 4) {
                                    messageApi.warning(
                                      "최대 4개의 Camera만 추가할 수 있습니다."
                                    );
                                    return;
                                  }
                                  add(initData.camera);
                                  setCollapsedModule((prev) => ({
                                    ...prev,
                                    [`camera_${fields.length}`]: false,
                                  }));
                                  messageApi.success(
                                    "Camera가 추가되었습니다."
                                  );
                                }}
                              />
                            )}
                          </Form.List>
                        </span>
                      </div>
                      <div>
                        <div style={{ marginTop: "20px" }}>
                          <Form.Item
                            label="SOURCES"
                            name={["ez_slam", "camera_sources"]}
                          >
                            <Select
                              mode="multiple"
                              size="middle"
                              placeholder="Please select"
                              onChange={(value) =>
                                handleChange(value, "camera_sources")
                              } // 필드 이름 전달
                              style={{ width: "300px" }}
                              options={
                                form_localization
                                  .getFieldValue(["ez_slam", "cameraItems"])
                                  ?.map((_: any, index: number) => ({
                                    label: `camera${index + 1}`,
                                    value: `camera${index + 1}`,
                                  })) || []
                              }
                            />
                          </Form.Item>
                        </div>
                        {/* Camera 폼 리스트 */}
                        <Form.List name={["ez_slam", "cameraItems"]}>
                          {(fields, { add, remove }) => (
                            <div
                              style={{
                                display: "flex",
                                rowGap: 16,
                                flexDirection: "column",
                              }}
                            >
                              {fields.map(
                                ({ key, name, ...restField }, index) => (
                                  <Card
                                    key={key}
                                    size="small"
                                    title={
                                      <span
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                        }}
                                      >
                                        camera{name + 1}
                                        {collapsedModule[`camera_${name}`] ? (
                                          <DownOutlined
                                            onClick={() =>
                                              toggleModuleCollapse(
                                                `camera_${name}`
                                              )
                                            }
                                          />
                                        ) : (
                                          <UpOutlined
                                            onClick={() =>
                                              toggleModuleCollapse(
                                                `camera_${name}`
                                              )
                                            }
                                          />
                                        )}
                                      </span>
                                    }
                                    extra={
                                      <Popconfirm
                                        title="삭제 하시겠습니까?"
                                        okText="네"
                                        cancelText="아니요"
                                        onConfirm={() => remove(name)}
                                      >
                                        <CloseOutlined />
                                      </Popconfirm>
                                    }
                                  >
                                    {!collapsedModule[`camera_${name}`] && (
                                      <>
                                        <Form.Item
                                          label="TOPIC"
                                          name={[name, "topic"]}
                                        >
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]?.topic
                                              }
                                              onChange={(e) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "topic",
                                                  e.target.value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="TOPIC">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "topic",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        topic:
                                                          originLocalInfo
                                                            .ez_slam
                                                            .cameraItems[index]
                                                            .topic ||
                                                          initData.camera.topic,
                                                      },
                                                    },
                                                  }
                                                );
                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="INFO TOPIC"
                                          name={[name, "info_topic"]}
                                        >
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]
                                                  ?.info_topic
                                              }
                                              onChange={(e) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "info_topic",
                                                  e.target.value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="INFO TOPIC">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "info_topic",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        info_topic:
                                                          originLocalInfo
                                                            .ez_slam
                                                            .cameraItems[index]
                                                            .info_topic ||
                                                          initData.camera
                                                            .info_topic,
                                                      },
                                                    },
                                                  }
                                                );
                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="FRAME ID"
                                          name={[name, "frame_id"]}
                                        >
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]?.frame_id
                                              }
                                              onChange={(e) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "frame_id",
                                                  e.target.value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="FRAME ID">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "frame_id",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        frame_id:
                                                          originLocalInfo
                                                            .ez_slam
                                                            .cameraItems[index]
                                                            .frame_id ||
                                                          initData.camera
                                                            .frame_id,
                                                      },
                                                    },
                                                  }
                                                );
                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="SENSOR MIN RANGE"
                                          name={[name, "sensor_min_range"]}
                                        >
                                          <HorizonDiv>
                                            <InputNumber
                                              step={0.1}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]
                                                  ?.sensor_min_range
                                              }
                                              onChange={(value) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "sensor_min_range",
                                                  value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="SENSOR MIN RANGE">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "sensor_min_range",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        sensor_min_range:
                                                          originLocalInfo
                                                            .ez_slam
                                                            .cameraItems[index]
                                                            .sensor_min_range ||
                                                          initData.camera
                                                            .sensor_min_range,
                                                      },
                                                    },
                                                  }
                                                );
                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="SENSOR MAX RANGE"
                                          name={[name, "sensor_max_range"]}
                                        >
                                          <HorizonDiv>
                                            <InputNumber
                                              step={0.1}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]
                                                  ?.sensor_max_range
                                              }
                                              onChange={(value) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "sensor_max_range",
                                                  value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="SENSOR MAX RANGE">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "sensor_max_range",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        sensor_max_range:
                                                          originLocalInfo
                                                            .ez_slam
                                                            .cameraItems[index]
                                                            .sensor_max_range ||
                                                          initData.camera
                                                            .sensor_max_range,
                                                      },
                                                    },
                                                  }
                                                );
                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item
                                          label="USE CAMERA INFO"
                                          name={[name, "use_camera_info"]}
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
                                                style={{ width: "300px" }}
                                                defaultValue={
                                                  localInfo.ez_slam.cameraItems[
                                                    index
                                                  ]?.use_camera_info
                                                }
                                                onChange={(value) =>
                                                  handleItemChange(
                                                    "cameraItems",
                                                    "use_camera_info",
                                                    value,
                                                    index
                                                  )
                                                }
                                                options={[
                                                  {
                                                    value: true,
                                                    label: "True",
                                                  },
                                                  {
                                                    value: false,
                                                    label: "False",
                                                  },
                                                ]}
                                              />
                                              <Tooltip title="USE CAMERA INFO">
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
                                              onClick={() =>
                                                handleItemReset(
                                                  "cameraItems",
                                                  "use_camera_info",
                                                  index,
                                                  initData.camera
                                                    .use_camera_info
                                                )
                                              }
                                            >
                                              초기화
                                            </Button> */}
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item label="D" name={[name, "d"]}>
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={arrayToString(
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]?.d
                                              )}
                                              onChange={(e) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "d",
                                                  e.target.value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="DISTORTION COEFFICIENTS">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "d",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        d:
                                                          arrayToString(
                                                            originLocalInfo
                                                              .ez_slam
                                                              .cameraItems[
                                                              index
                                                            ].d
                                                          ) ||
                                                          initData.camera.d,
                                                      },
                                                    },
                                                  }
                                                );
                                                onFormChange();
                                              }}
                                            >
                                              초기화
                                            </Button>
                                          </HorizonDiv>
                                        </Form.Item>

                                        <Form.Item label="K" name={[name, "k"]}>
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={arrayToString(
                                                originLocalInfo.ez_slam
                                                  .cameraItems[index]?.k
                                              )}
                                              onChange={(e) =>
                                                handleItemChange(
                                                  "cameraItems",
                                                  "k",
                                                  e.target.value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="CAMERA MATRIX">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "cameraItems",
                                                    name,
                                                    "k",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    cameraItems: {
                                                      [name]: {
                                                        k:
                                                          arrayToString(
                                                            originLocalInfo
                                                              .ez_slam
                                                              .cameraItems[
                                                              index
                                                            ].k
                                                          ) ||
                                                          initData.camera.k,
                                                      },
                                                    },
                                                  }
                                                );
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
                                )
                              )}
                            </div>
                          )}
                        </Form.List>
                      </div>

                      {/* IMU 폼 제목 */}
                      <div
                        style={{
                          padding: "5px 10px 5px 10px",
                          border: "solid 0px #607D8B",
                          background: "#607D8B",
                          borderRadius: "8px 8px 0px 0px",
                          marginTop: "16px",
                        }}
                      >
                        <span style={{ color: "#FFF" }}>IMUs </span>
                        <Tooltip title="List of IMU sensors on the localization.">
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
                          <Form.List name={["ez_slam", "imuItems"]}>
                            {(fields, { add }) => (
                              <PlusCircleOutlined
                                style={{ fontSize: "20px", color: "#FFF" }}
                                onClick={() => {
                                  if (fields.length >= 4) {
                                    messageApi.warning(
                                      "최대 4개의 IMU만 추가할 수 있습니다."
                                    );
                                    return;
                                  }
                                  add(initData.imu);
                                  setCollapsedModule((prev) => ({
                                    ...prev,
                                    [`imu_${fields.length}`]: false,
                                  }));
                                  messageApi.success("IMU가 추가되었습니다.");
                                }}
                              />
                            )}
                          </Form.List>
                        </span>
                      </div>
                      <div>
                        <div style={{ marginTop: "20px" }}>
                          <Form.Item
                            label="SOURCES"
                            name={["ez_slam", "imu_sources"]}
                          >
                            <Select
                              mode="multiple"
                              size="middle"
                              placeholder="Please select"
                              onChange={(value) =>
                                handleChange(value, "imu_sources")
                              } // 필드 이름 전달
                              style={{ width: "300px" }}
                              options={
                                form_localization
                                  .getFieldValue(["ez_slam", "imuItems"])
                                  ?.map((_: any, index: number) => ({
                                    label: `imu${index + 1}`,
                                    value: `imu${index + 1}`,
                                  })) || []
                              }
                            />
                          </Form.Item>
                        </div>
                        {/* IMU 폼 리스트 */}
                        <Form.List name={["ez_slam", "imuItems"]}>
                          {(fields, { add, remove }) => (
                            <div
                              style={{
                                display: "flex",
                                rowGap: 16,
                                flexDirection: "column",
                              }}
                            >
                              {fields.map(
                                ({ key, name, ...restField }, index) => (
                                  <Card
                                    key={key}
                                    size="small"
                                    title={
                                      <span
                                        style={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: "8px",
                                        }}
                                      >
                                        imu{name + 1}
                                        {collapsedModule[`imu_${name}`] ? (
                                          <DownOutlined
                                            onClick={() =>
                                              toggleModuleCollapse(
                                                `imu_${name}`
                                              )
                                            }
                                          />
                                        ) : (
                                          <UpOutlined
                                            onClick={() =>
                                              toggleModuleCollapse(
                                                `imu_${name}`
                                              )
                                            }
                                          />
                                        )}
                                      </span>
                                    }
                                    extra={
                                      <Popconfirm
                                        title="삭제 하시겠습니까?"
                                        okText="네"
                                        cancelText="아니요"
                                        onConfirm={() => remove(name)}
                                      >
                                        <CloseOutlined />
                                      </Popconfirm>
                                    }
                                  >
                                    {!collapsedModule[`imu_${name}`] && (
                                      <>
                                        <Form.Item
                                          label="TOPIC"
                                          name={[name, "topic"]}
                                        >
                                          <HorizonDiv>
                                            <Input
                                              style={{ width: "300px" }}
                                              defaultValue={
                                                originLocalInfo.ez_slam
                                                  .imuItems[index]?.topic
                                              }
                                              onChange={(e) =>
                                                handleItemChange(
                                                  "imuItems",
                                                  "topic",
                                                  e.target.value,
                                                  index
                                                )
                                              }
                                            />
                                            <Tooltip title="TOPIC">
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
                                                form_localization.resetFields([
                                                  [
                                                    "ez_slam",
                                                    "imuItems",
                                                    name,
                                                    "topic",
                                                  ],
                                                ]);
                                                form_localization.setFieldsValue(
                                                  {
                                                    imuItems: {
                                                      [name]: {
                                                        topic:
                                                          originLocalInfo
                                                            .ez_slam.imuItems[
                                                            index
                                                          ].topic ||
                                                          initData.imu.topic,
                                                      },
                                                    },
                                                  }
                                                );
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
                                )
                              )}
                            </div>
                          )}
                        </Form.List>
                      </div>
                    </>
                  )}
                </Card>
              </div>
              {/* localization 폼 리스트 ez_slam 종료 */}
            </div>
            {/* Ez-SLAM 폼 리스트 종료 */}
          </Space>
        </Form>
      )}
    </>
  );
}

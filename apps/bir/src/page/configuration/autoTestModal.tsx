import React, { useEffect, useState, useRef } from "react";
import { Button, ConfigProvider, Modal, Tooltip } from "antd";
import { WarningTwoTone, CheckCircleTwoTone } from "@ant-design/icons";
import styled from "styled-components";
import { getStatus } from "../../api/api";
import { MdHelp } from "react-icons/md";

// 스타일을 객체로 정의
const modalClassNames = {
  body: "my-modal-body",
  mask: "my-modal-mask",
  header: "my-modal-header",
  footer: "my-modal-footer",
  content: "my-modal-content",
};

// CSS 스타일을 문자열로 정의 (별도 CSS 파일로 분리 가능)
const globalStyles = `
  .my-modal-body {
    background: #e6f7ff;
    padding: 12px; 
    max-height: 300px; /* 최대 높이 설정 */
    overflow-y: auto; /* 세로 스크롤 활성화 */
  }
  .my-modal-mask {
    box-shadow: inset 0 0 15px #fff;
  }
  .my-modal-header {
    border-bottom: 1px dotted #1890ff; 
  }
  .my-modal-footer {
    color: #1890ff; 
  }
  .my-modal-content {
    border: 1px solid #333;
    height: 620px !important; /* 메인 모달 높이 고정 */
  }
  .small-modal-content {
    border: 1px solid #333;
    padding: 16px;
    height: 240px !important; /* 작은 모달 전체 높이 */
  }
  .small-modal-body {
    height: 120px !important; /* 작은 모달 body 높이 */
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
  }
  .small-modal-footer {
    display: flex;
    justify-content: center;
    padding: 10px 0;
  }
`;

const SmallButton = styled.button`
  padding: 4px 8px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
  text-decoration: none;
  color: #000;
  background-color: "#E4EAF7";
  border: solid 1px #ccc;
  border-radius: 0px;
  cursor: pointer;
  transition: background-color 0.3s;
  width: 40px;
`;

interface AutoTestmodalProps {
  open: boolean;
  onAction: () => void; // Configuration에서 전달받은 함수
  onCancel: () => void; // 모달 닫기 함수
}

// 전역 스타일을 삽입하기 위한 컴포넌트
const GlobalStyles = () => <style>{globalStyles}</style>;

const AutoTestModal: React.FC<AutoTestmodalProps> = ({
  open,
  onAction,
  onCancel,
}) => {
  const modalStyles = {
    header: {
      borderLeft: "5px solid #1890ff", // token.colorPrimary 대체
      borderRadius: 0,
      paddingInlineStart: 5,
    },
    body: {
      boxShadow: "inset 0 0 5px #999",
      borderRadius: 5,
      height: "490px",
      maxHeight: "490px", // 높이 대신 최대 높이 설정
      overflowY: "auto", // 세로 스크롤 활성화
      padding: "10px 10px",
    },
    mask: {
      backdropFilter: "blur(10px)",
    },
    footer: {
      borderTop: "1px solid #333",
      paddingTop: "10px",
    },
    content: {
      boxShadow: "0 0 30px #999",
    },
  };

  const MODAL_MILLI_SECOND = 10000;
  const MODAL_SECOND_LABEL = 10;

  const [msg, setMsg] = useState<any>("");
  const [isSmallModalOpen, setIsSmallModalOpen] = useState(false); // 작은 모달 상태
  const [remainingTime, setRemainingTime] = useState(MODAL_SECOND_LABEL); // 남은 시간 상태 추가
  const intervalIds = useRef<NodeJS.Timeout[]>([]); // 인터벌 ID 저장
  const resolveRef = useRef<any>(null); // Promise 해결 함수 저장
  const currentStepIndexRef = useRef<number>(0); // 현재 단계 인덱스 저장
  const timerIds = useRef<NodeJS.Timeout[]>([]); // 타이머 ID 저장용 ref 추가
  const [currentStep, setCurrentStep] = useState<any>(null); // 현재 단계 객체 저장

  const VIEW_TYPE = {
    OKNG: "okng", // 0: ng, 1: ok
    OKNG1: "ngok", // 0: ok, 1: ng
    ONOFF: "onoff", // 0: off, 1: on
    CHECK: "check", // 일정 시간 팝업 띄우고 0: ng, 1: ok
    CHECK1: "check1", // 일정 시간 팝업 띄우고 0: ok, 1: ng
    CHECK2: "check2", // 128: ok, 그 외: ng
    TEXT: "text", // 결과 텍스트 출력
    PERCENT: "percent", // 퍼센트 표시
    VALUE: "value", // 값이 있으면 ok, 없으면 ng
    AUTOMANUAL: "automanual", // 0: auto, 1: manual
    STATUS: "status",
  };

  const statusList = [
    {
      code: "0",
      label: "ROBOT_STATUS_UNKNOWN",
      title: "UNKNOWN",
    },
    {
      code: "1",
      label: "ROBOT_STATUS_NORMAL",
      title: "NORMAL",
    },
    {
      code: "2",
      label: "ROBOT_STATUS_CHARGING",
      title: "CHARGING",
    },
    {
      code: "3",
      label: "ROBOT_STATUS_DEAD_SAFETY_MCU",
      title: "DEAD SAFETY MCU",
    },
    {
      code: "4",
      label: "ROBOT_STATUS_DEAD_EMS",
      title: "DEAD EMS",
    },
    {
      code: "5",
      label: "ROBOT_STATUS_DEAD_MOTOR_CAN",
      title: "DEAD MOTOR CAN",
    },
    {
      code: "6",
      label: "ROBOT_STATUS_DEAD_UNKNOWN",
      title: "DEAD UNKNOWN",
    },
    {
      code: "7",
      label: "ROBOT_STATUS_DEAD_2",
      title: "DEAD 2",
    },
    {
      code: "8",
      label: "ROBOT_STATUS_SENSOR_PROTECTION",
      title: "SENSOR PROTECTION",
    },

    {
      code: "9",
      label: "ROBOT_STATUS_SENSOR_WARNING",
      title: "SENSOR WARNING",
    },
    {
      code: "10",
      label: "ROBOT_STATUS_LIDAR_DUST_ERROR",
      title: "LIDAR DUST ERROR",
    },
    {
      code: "11",
      label: "ROBOT_STATUS_LIDAR_DUST_WARNING",
      title: "LIDAR DUST WARNING",
    },
  ];

  const stepListOrgin = [
    {
      no: 1,
      title: "로봇 상태",
      key: "robot_status",
      desc: "로봇 상태 확인",
      sucessMsg: "",
      failMsg: "로봇 상태 확인",
      active: true,
      viewType: VIEW_TYPE.STATUS,
    },

    {
      no: 2,
      title: "브레이크 확인",
      key: "brake_status",
      desc: "비상정지 버튼 누른 후 brake 걸림 확인",
      sucessMsg: "",
      failMsg:
        "비상정지를 눌렀으나 Brake가 체결되지 않았습니다\nBrake 설정을 확인해 주세요",
      active: true,
      viewType: VIEW_TYPE.OKNG,
    },
    {
      no: 3,
      title: "IMU",
      key: "",
      desc: "IMU Sensor 동작 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG,
    },
    {
      no: 4,
      title: "CAN 통신",
      key: "",
      desc: "CAN 통신 동작 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG,
    },
    {
      no: 5,
      title: "전방 라이다",
      key: "scan",
      desc: "전진 시 장애물에 의한 정지 확인(Protection)",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.VALUE,
    },
    {
      no: 6,
      title: "후방 라이다",
      key: "rear_scan",
      desc: "후진 시 장애물에 의한 정지 확인(Protection)",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.VALUE,
    },

    {
      no: 7,
      title: "FAN 동작",
      key: "",
      desc: "FAN 동작 여부 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG,
    },
    {
      no: 8,
      title: "LED 동작",
      key: "",
      desc: "LED 동작 여부 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG,
    },

    {
      no: 9,
      title: "Relay Out Port 1",
      key: "",
      desc: "Port 1 신호 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG,
    },
    {
      no: 10,
      title: "Relay Out Port 2",
      key: "",
      desc: "Port 2 신호 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG,
    },
    {
      no: 11,
      title: "모터 동작",
      key: "encoder_error",
      desc: "전진/후진/회전 동작 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.OKNG1,
    },
    {
      no: 12,
      title: "모터 전류 Overflow",
      key: "current_limit",
      desc: "모터 전류 Overflow",
      sucessMsg: "",
      failMsg: "",
      active: false,
      viewType: VIEW_TYPE.OKNG1,
    },

    {
      no: 13,
      title: "전자석 체결",
      // key: "magnetic_enable_cmd",
      key: "magnetic_status",
      desc: "전자석 체결",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.ONOFF,
    },
    {
      no: 14,
      title: "주행메뉴얼/오토스위치",
      key: "joy_mode",
      desc: "스위치 버튼 신호 확인(수동/자동)",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.AUTOMANUAL, // 결과 예외 처리  (1: Auto, 2: Manual)
    },
    {
      no: 15,
      title: "안전제어기 state",
      key: "safety_state",
      desc: "안전제어기 state",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.TEXT,
    },
    {
      no: 16,
      title: "배터리 상태",
      key: "battery_status",
      desc: "배터리 상태",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.PERCENT,
    },
    {
      no: 17,
      title: "스타트 버튼 신호",
      key: "start_switch",
      desc: "리셋 버튼 동작 여부 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.CHECK,
    },
    {
      no: 18,
      title: "비상 정지(EMS) 버튼 신호",
      key: "estop_switch_status",
      desc: "비상정지 버튼 누를 경우 신호 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.CHECK,
    },
    {
      no: 19,
      title: "브레이크 릴리즈 버튼",
      key: "brake_release_switch",
      desc: "브레이크 릴리즈 버튼 누른 후 brake 풀림 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.CHECK,
    },
    {
      no: 20,
      title: "범퍼 신호",
      key: "bumper_status",
      desc: "주행 중 범퍼 신호 및 정지 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
      viewType: VIEW_TYPE.CHECK2,
    },
  ];

  // axios로 서버에 요청 보내는 함수
  const fetchStepStatus = async (key: string) => {
    // setLoading(true);
    try {
      const data = await getStatus(key);
      return data;
    } catch (err) {
      // setError('Error loading users');
    } finally {
      // setLoading(false);
    }
  };

  // 1초 지연을 위한 헬퍼 함수 (타이머 ID 저장)
  const delay = (ms: number) =>
    new Promise((resolve) => {
      const timerId = setTimeout(resolve, ms);
      timerIds.current.push(timerId); // 타이머 ID 저장
    });

  const autoTestStep = async () => {
    // 기존 타이머 정리
    timerIds.current.forEach(clearTimeout);
    timerIds.current = []; // 타이머 배열 초기화

    setMsg([]); // 메시지 초기화

    currentStepIndexRef.current = 0;
    const newMessages: any = [];

    // stepList를 순회하며 axios 요청
    for (const step of stepListOrgin) {
      if (!step.active) continue; // 비활성 단계는 건너뜀

      let isOk = false;

      // 서버에 상태 요청
      const result = await fetchStepStatus(step.key);

      let checkRes = false;
      if (step.viewType === VIEW_TYPE.CHECK && result.data.value === "0") {
        setCurrentStep(step); // 현재 단계 객체 저장
        setIsSmallModalOpen(true);
        setRemainingTime(MODAL_SECOND_LABEL); // 모달이 열릴 때 타이머 초기화

        // 작은 모달에서 확인 버튼을 누를 때까지 대기
        const res: boolean = await new Promise((resolve) => {
          resolveRef.current = resolve;
        });
        checkRes = res;
        setIsSmallModalOpen(false);
        setCurrentStep(null); // 모달 닫힐 때 초기화
      }

      if (step.viewType === VIEW_TYPE.CHECK1 && result.data.value === "1") {
        setCurrentStep(step); // 현재 단계 객체 저장
        setIsSmallModalOpen(true);
        setRemainingTime(MODAL_SECOND_LABEL); // 모달이 열릴 때 타이머 초기화

        // 작은 모달에서 확인 버튼을 누를 때까지 대기
        const res: boolean = await new Promise((resolve) => {
          resolveRef.current = resolve;
        });
        checkRes = res;
        setIsSmallModalOpen(false);
        setCurrentStep(null); // 모달 닫힐 때 초기화
      }

      if (step.viewType === VIEW_TYPE.CHECK2 && result.data.value !== "128") {
        setCurrentStep(step); // 현재 단계 객체 저장
        setIsSmallModalOpen(true);
        setRemainingTime(MODAL_SECOND_LABEL); // 모달이 열릴 때 타이머 초기화

        // 작은 모달에서 확인 버튼을 누를 때까지 대기
        const res: boolean = await new Promise((resolve) => {
          resolveRef.current = resolve;
        });
        checkRes = res;
        setIsSmallModalOpen(false);
        setCurrentStep(null); // 모달 닫힐 때 초기화
      }

      if (
        (step.viewType === VIEW_TYPE.OKNG ||
          step.viewType === VIEW_TYPE.ONOFF ||
          step.viewType === VIEW_TYPE.CHECK) &&
        result.data.value === "1"
      ) {
        isOk = true;
      } else if (
        (step.viewType === VIEW_TYPE.OKNG1 ||
          step.viewType === VIEW_TYPE.CHECK1) &&
        result.data.value === "0"
      ) {
        isOk = true;
      } else if (
        step.viewType === VIEW_TYPE.CHECK2 &&
        result.data.value === "128"
      ) {
        isOk = true;
      } else if (step.viewType === VIEW_TYPE.VALUE && result.data.value) {
        isOk = true;
      } else if (checkRes === true) {
        isOk = true;
      }

      let okButtonColor = "";
      let ngButtonColor = "";

      okButtonColor = isOk ? "#4CAF50" : "#e4eaf7"; // 빨간색 또는 기본
      ngButtonColor = !isOk ? "#ff0000" : "#e4eaf7"; // 빨간색 또는 기본

      let statusIcon = <CheckCircleTwoTone />;
      if (
        step.viewType === VIEW_TYPE.OKNG ||
        step.viewType === VIEW_TYPE.OKNG1 ||
        step.viewType === VIEW_TYPE.ONOFF ||
        step.viewType === VIEW_TYPE.VALUE ||
        step.viewType === VIEW_TYPE.CHECK ||
        step.viewType === VIEW_TYPE.CHECK1 ||
        step.viewType === VIEW_TYPE.CHECK2
      ) {
        statusIcon = isOk ? (
          <CheckCircleTwoTone />
        ) : (
          <WarningTwoTone twoToneColor="#eb2f96" />
        );
      } else {
        statusIcon = <CheckCircleTwoTone />;
      }

      const ngButton =
        step.failMsg && !isOk ? (
          <Tooltip
            placement="topLeft"
            title={
              <div>
                {step.failMsg.split("\n").map((line, index) => (
                  <React.Fragment key={index}>
                    {line}
                    {index < step.failMsg.split("\n").length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
            }
          >
            <SmallButton style={{ backgroundColor: ngButtonColor }}>
              {step.viewType === VIEW_TYPE.ONOFF ? "OFF" : "NG"}
            </SmallButton>
          </Tooltip>
        ) : (
          <SmallButton style={{ backgroundColor: ngButtonColor }}>
            {step.viewType === VIEW_TYPE.ONOFF ? "OFF" : "NG"}
          </SmallButton>
        );

      const okngPrint = (
        <>
          <SmallButton
            style={{ backgroundColor: okButtonColor, marginRight: "10px" }}
          >
            {step.viewType === VIEW_TYPE.ONOFF ? "ON" : "OK"}
          </SmallButton>
          {ngButton}
        </>
      );

      // viewType: VIEW_TYPE.TEXT
      let message = "";
      if (step.viewType === VIEW_TYPE.TEXT) {
        message = "state : " + result.data.value;
      }

      if (step.viewType === VIEW_TYPE.PERCENT) {
        message = result.data.value + " %";
        if (!result.data.value) {
          message = "0 %";
        }
      }

      if (step.viewType === VIEW_TYPE.AUTOMANUAL) {
        message = result.data.value === "1" ? "Auto" : "Manual";
      }

      if (step.viewType === VIEW_TYPE.VALUE && result.data.value) {
        isOk = true;
      }

      if (step.viewType === VIEW_TYPE.STATUS) {
        for (const status of statusList) {
          if (result.data.value === status.code) {
            message = status.title;
          }
        }
      }

      const messagePrint = (
        <>
          <span style={{ paddingRight: "0px", fontWeight: "bold" }}>
            {message}
          </span>
        </>
      );

      newMessages.push(
        <div
          key={step.no}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "10px",
          }}
        >
          <span>
            {statusIcon} {step.title}
            <Tooltip title={step.desc}>
              <MdHelp
                style={{
                  fontSize: "20px",
                  color: "#AED694",
                  verticalAlign: "middle",
                  paddingBottom: "2px",
                  marginLeft: "10px",
                }}
              />
            </Tooltip>
          </span>

          <div>
            {(step.viewType === VIEW_TYPE.OKNG ||
              step.viewType === VIEW_TYPE.OKNG1 ||
              step.viewType === VIEW_TYPE.ONOFF ||
              step.viewType === VIEW_TYPE.CHECK ||
              step.viewType === VIEW_TYPE.CHECK1 ||
              step.viewType === VIEW_TYPE.CHECK2 ||
              step.viewType === VIEW_TYPE.VALUE) &&
              okngPrint}

            {(step.viewType === VIEW_TYPE.TEXT ||
              step.viewType === VIEW_TYPE.PERCENT ||
              step.viewType === VIEW_TYPE.AUTOMANUAL ||
              step.viewType === VIEW_TYPE.STATUS) &&
              messagePrint}
          </div>
        </div>
      );

      // 상태 업데이트
      setMsg([...newMessages]);

      // 1초 지연 추가
      await delay(500);
    }
  };

  // 작은 모달 타이머 설정
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    let countdown: NodeJS.Timeout | null = null;
    let statusInterval: NodeJS.Timeout | null = null;
    let previousValue: string | null = null; // 이전 상태 값 저장

    if (isSmallModalOpen) {
      timer = setTimeout(() => {
        setIsSmallModalOpen(false);
        resolveRef.current?.(false);
      }, MODAL_MILLI_SECOND);

      // 1초마다 남은 시간 갱신
      countdown = setInterval(() => {
        setRemainingTime((prev) => {
          if (prev <= 1) {
            clearInterval(countdown!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // 0.1초 간격으로 상태 조회
      statusInterval = setInterval(async () => {
        try {
          const result = await fetchStepStatus(currentStep.key);
          const currentValue = result.data.value;

          // 이전 값과 비교하여 변경 감지
          if (
            previousValue !== null &&
            previousValue === "0" &&
            currentValue === "1"
          ) {
            setIsSmallModalOpen(false); // 모달 닫기
            resolveRef.current?.(true); // Promise 해결
            clearInterval(statusInterval!); // 상태 조회 중지
          } else if (
            currentStep.viewType === VIEW_TYPE.CHECK2 &&
            previousValue !== "128" &&
            currentValue === "128"
          ) {
            setIsSmallModalOpen(false); // 모달 닫기
            resolveRef.current?.(true); // Promise 해결
            clearInterval(statusInterval!); // 상태 조회 중지
          }

          previousValue = currentValue; // 현재 값을 이전 값으로 저장
        } catch (err) {
          console.error("Status fetch error:", err);
        }
      }, 100); // 0.1초 간격
    }

    // 정리 함수
    return () => {
      if (timer) clearTimeout(timer);
      if (countdown) clearInterval(countdown);
      if (statusInterval) clearInterval(statusInterval);
    };
  }, [isSmallModalOpen, currentStep]);

  useEffect(() => {
    if (open) {
      setMsg([]); // 모달이 열릴 때 메시지 초기화
      autoTestStep(); // 모달이 열리면 테스트 시작
    }
    return () => {
      // 모달이 닫힐 때 인터벌 및 타이머 정리
      intervalIds.current.forEach(clearInterval);
      intervalIds.current = [];
      timerIds.current.forEach(clearTimeout);
      timerIds.current = [];
    };
  }, [open]);

  return (
    <>
      <GlobalStyles />
      <ConfigProvider
        modal={{
          classNames: modalClassNames,
          //@ts-ignore
          styles: modalStyles,
        }}
      >
        {/* 메인 모달 */}
        <Modal
          title="AUTO TEST"
          open={open}
          classNames={modalClassNames}
          style={modalStyles.content}
          onOk={() => {
            onAction(); // 확인 버튼에서 함수 호출
            onCancel();
          }}
          width={900}
          onCancel={onCancel}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <Button
                type="primary"
                onClick={() => {
                  setMsg([]); // 메시지 초기화
                  autoTestStep(); // autoTestStep 재실행
                }}
              >
                AutoTest(재)실행
              </Button>
              <CancelBtn />
            </>
          )}
        >
          <div>{msg}</div>
        </Modal>

        {/* 작은 모달 (step.no === 3, 4) */}
        <Modal
          title={`${currentStep?.title || "Check"} Check`} // 현재 단계의 title 사용
          open={isSmallModalOpen}
          width={420}
          closable={false}
          classNames={{
            content: "small-modal-content",
            body: "small-modal-body",
          }}
          footer={(_, {}) => (
            <>
              <Button
                type="primary"
                onClick={() => {
                  setIsSmallModalOpen(false); // 작은 모달 닫기
                  resolveRef.current?.(false); // Promise를 false로 resolve하여 작업 취소
                }}
              >
                단계취소
              </Button>
            </>
          )}
        >
          <p style={{ fontWeight: "bold" }}>
            "{currentStep?.title || "단계"}" 단계에서 확인이 필요합니다
            <br />
            {currentStep?.title} 버튼을 눌러주세요
            {/* {currentStep?.key === "estop_switch_status"
              ? "estop 버튼을 눌러주세요"
              : "브레이크 릴리즈 버튼을 눌러주세요"} */}
            <span style={{ color: "#ff0000" }}>
              <br />
              <center>{remainingTime}초 후 자동으로 닫힙니다</center>
            </span>
          </p>
        </Modal>
      </ConfigProvider>
    </>
  );
};

export default AutoTestModal;

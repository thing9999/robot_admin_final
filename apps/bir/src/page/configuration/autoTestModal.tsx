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
    height: 420px !important; /* 메인 모달 높이 고정 */
  }
  .small-modal-content {
    border: 1px solid #333;
    padding: 16px;
    height: 200px !important; /* 작은 모달 전체 높이 */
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
      height: "300px",
      maxHeight: "300px", // 높이 대신 최대 높이 설정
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

  const [msg, setMsg] = useState<JSX.Element | string>("");
  const [isSmallModalOpen, setIsSmallModalOpen] = useState(false); // 작은 모달 상태
  const [remainingTime, setRemainingTime] = useState(5); // 남은 시간 상태 추가
  const intervalIds = useRef<NodeJS.Timeout[]>([]); // 인터벌 ID 저장
  const resolveRef = useRef<(value: unknown) => void>(); // Promise 해결 함수 저장
  const currentStepIndexRef = useRef<number>(0); // 현재 단계 인덱스 저장
  const updatedMsgRef = useRef<JSX.Element[]>([]); // 메시지 배열 저장
  const [estopSwitchStatus, setStopSwitchStatus] = useState("");
  const timerIds = useRef<NodeJS.Timeout[]>([]); // 타이머 ID 저장용 ref 추가

  const stepListOrgin = [
    {
      no: 1,
      title: "로봇 상태",
      key: "robot_status",
      desc: "로봇 상태 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
    },
    {
      no: 2,
      title: "스타트 버튼 신호",
      key: "start_switch",
      desc: "리셋 버튼 동작 여부 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
    },
    {
      no: 3,
      title: "비상 정지(EMS) 버튼1 신호",
      key: "estop_switch_status",
      desc: "비상정지 버튼 누를 경우 신호 확인",
      sucessMsg: "",
      failMsg: "",
      active: true,
    },
    {
      no: 4,
      title: "브레이크 확인",
      key: "start_switch",
      desc: "비상정지 버튼 누른 후 brake 걸림 확인",
      sucessMsg: "",
      failMsg:
        "비상정지를 눌렀으나 Brake가 체결되지 않았습니다\nBrake 설정을 확인해 주세요",
      active: false,
    },
    {
      no: 5,
      title: "브레이크 릴리즈 버튼",
      key: "start_switch",
      desc: "브레이크 릴리즈 버튼 누른 후 brake 풀림 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 6,
      title: "IMU",
      key: "start_switch",
      desc: "IMU Sensor 동작 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 7,
      title: "CAN 통신",
      key: "start_switch",
      desc: "CAN 통신 동작 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 8,
      title: "전방 라이다",
      key: "start_switch",
      desc: "전진 시 장애물에 의한 정지 확인(Protection)",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 9,
      title: "후방 라이다",
      key: "start_switch",
      desc: "후진 시 장애물에 의한 정지 확인(Protection)",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 10,
      title: "범퍼 신호",
      key: "start_switch",
      desc: "주행 중 범퍼 신호 및 정지 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 11,
      title: "FAN 동작",
      key: "start_switch",
      desc: "FAN 동작 여부 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 12,
      title: "LED 동작",
      key: "start_switch",
      desc: "LED 동작 여부 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 13,
      title: "주행메뉴얼/오토스위치",
      key: "start_switch",
      desc: "스위치 버튼 신호 확인(수동/자동)",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 14,
      title: "Relay Out Port 1",
      key: "start_switch",
      desc: "Port 1 신호 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 15,
      title: "Relay Out Port 2",
      key: "start_switch",
      desc: "Port 2 신호 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
    {
      no: 16,
      title: "모터 동작",
      key: "start_switch",
      desc: "전진/후진/회전 동작 확인",
      sucessMsg: "",
      failMsg: "",
      active: false,
    },
  ];

  const [stepList, setStepList] = useState(stepListOrgin);

  // axios로 서버에 요청 보내는 함수
  const fetchStepStatus = async (key: string) => {
    // setLoading(true);
    try {
      const data = await getStatus(key);
      console.log("data :::::::::: ", data);
      // if (data === undefined || data === null) {
      //   console.log("에러");
      //   return;
      // }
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
    const newMessages: JSX.Element[] = [];

    // stepList를 순회하며 axios 요청
    for (const step of stepList) {
      // if (!step.active) continue; // 비활성 단계는 건너뜀

      // no: 3일 때 작은 모달 띄우기
      if (step.no === 3) {
        setIsSmallModalOpen(true);
        setRemainingTime(5); // 모달이 열릴 때 타이머 초기화

        // 작은 모달에서 확인 버튼을 누를 때까지 대기
        await new Promise((resolve) => {
          resolveRef.current = resolve;
        });
        setIsSmallModalOpen(false);
      }

      // 서버에 상태 요청
      const result = await fetchStepStatus(step.key);

      console.log("result :::::: ", result);

      // TODO: 아래 적용해 주어야 한다.
      let isOk = false;
      // if (result.success) {
      isOk = result.data.value !== "0";
      // } else {
      //   break;
      // }

      let okButtonColor = "";
      let ngButtonColor = "";
      // 임시
      if (step.no < 5) {
        console.log("result :::::::::::::::::::: ", result);
        okButtonColor = isOk ? "#ff0000" : "#e4eaf7"; // 빨간색 또는 기본
        ngButtonColor = !isOk ? "#ff0000" : "#e4eaf7"; // 빨간색 또는 기본
      }

      let statusIcon = isOk ? (
        <CheckCircleTwoTone />
      ) : (
        <WarningTwoTone twoToneColor="#eb2f96" />
      );

      // 임시
      if (step.no >= 5) {
        statusIcon = <WarningTwoTone twoToneColor="#FFEB3B" />;
      }

      // failMsg가 비어 있지 않을 때만 Tooltip 적용, \n을 줄바꿈으로 처리
      const ngButton = step.failMsg ? (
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
            NG
          </SmallButton>
        </Tooltip>
      ) : (
        <SmallButton style={{ backgroundColor: ngButtonColor }}>NG</SmallButton>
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
            <SmallButton
              style={{ backgroundColor: okButtonColor, marginRight: "10px" }}
            >
              OK
            </SmallButton>
            {ngButton}
          </div>
        </div>
      );

      // 상태 업데이트
      setMsg([...newMessages]);

      console.log("step.key === ", step.key);

      // 1초 지연 추가
      await delay(1000);
      console.log("step.status === ", result);
    }
  };

  // 작은 모달 타이머 설정
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    let countdown: NodeJS.Timeout | null = null;

    if (isSmallModalOpen) {
      // 5초 후 모달 닫기
      timer = setTimeout(() => {
        setIsSmallModalOpen(false);
        resolveRef.current?.(false);
      }, 5000);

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
    }

    // 정리 함수
    return () => {
      if (timer) clearTimeout(timer);
      if (countdown) clearInterval(countdown);
    };
  }, [isSmallModalOpen]);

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
          styles: modalStyles,
        }}
      >
        {/* 메인 모달 */}
        <Modal
          title="AUTO TEST"
          open={open}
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

        {/* 작은 모달 (step.no === 3) */}
        <Modal
          title="Ems Signal Check"
          open={isSmallModalOpen}
          width={400}
          closable={false}
          footer={null}
          classNames={{
            content: "small-modal-content",
            body: "small-modal-body",
          }}
        >
          <p style={{ fontWeight: "bold" }}>
            {stepList[2]?.title} 단계에서 확인이 필요합니다<br></br>estop 버튼을
            눌러주세요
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

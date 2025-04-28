import React, { useEffect, useState, useRef } from "react";
import { Button, ConfigProvider, Modal, Space } from "antd";
import {
  WarningTwoTone,
  CheckCircleTwoTone,
  SunFilled,
  ReloadOutlined,
  StopTwoTone,
  PlayCircleTwoTone,
} from "@ant-design/icons";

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
    height: 420px !important; /* 모달 높이 고정 */
  }
`;

interface AutoTestmodalProps {
  open: boolean;
  onAction: () => void; // Configulation에서 전달받은 함수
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
  const intervalIds = useRef<NodeJS.Timeout[]>([]); // 인터벌 ID 저장

  const stepList = [
    {
      no: 1,
      title: "lidar data connection",
      success: "ok",
      fail: "fail",
      rtnMsg: "0",
    },
    {
      no: 2,
      title: "motor driver connection",
      success: "ok",
      fail: "fail",
      rtnMsg: "0",
    },
    {
      no: 3,
      title: "ems signal check",
      success: "ok",
      fail: "fail",
      rtnMsg: "0",
    },
    {
      no: 4,
      title: "robot status",
      success: "0",
      fail: "fail",
      rtnMsg: "0",
    },
  ];

  const autoTestStep = () => {
    // 기존 인터벌 정리
    intervalIds.current.forEach(clearInterval);
    intervalIds.current = [];

    let currentStepIndex = 0;
    const updatedMsg: JSX.Element[] = [];

    const processStep = (stepIndex: number) => {
      if (stepIndex >= stepList.length) return; // 모든 단계 완료

      const step = stepList[stepIndex];
      let dotCount = 0;
      let isSuccess = false; // 성공 메시지 표시 여부

      // 초기 단계 메시지 설정
      updatedMsg[stepIndex] = (
        <div key={step.no}>
          <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
          {step.title}
        </div>
      );
      setMsg([...updatedMsg]);

      // 0.5초마다 점 추가
      const dotInterval = setInterval(() => {
        if (dotCount < 30) {
          dotCount++;
          if (dotCount === 29) {
            isSuccess = true; // dotCount가 12일 때 성공 메시지 표시 플래그 설정
          }
          updatedMsg[stepIndex] = (
            <div key={step.no}>
              <WarningTwoTone
                style={{ marginRight: 8 }}
                twoToneColor="#f5cb42"
              />
              {step.title} {" . ".repeat(dotCount)}
            </div>
          );
          setMsg([...updatedMsg]);
        } else {
          // 29개 점 추가 후 성공 메시지 유지 및 다음 단계로 이동
          clearInterval(dotInterval);
          updatedMsg[stepIndex] = (
            <div key={step.no}>
              <WarningTwoTone
                style={{ marginRight: 8 }}
                twoToneColor="#f5cb42"
              />
              {step.title} {" . ".repeat(29)} {/* 최종 상태에서 29개 점 유지 */}
              {step.success}
              <br />
            </div>
          );
          setMsg([...updatedMsg]);
          currentStepIndex++;
          processStep(currentStepIndex);
        }
      }, 130); // 0.5초마다 실행
      intervalIds.current.push(dotInterval); // 인터벌 ID 저장
    };

    processStep(currentStepIndex);
  };

  useEffect(() => {
    if (open) {
      setMsg([]); // 모달이 열릴 때 메시지 초기화
      autoTestStep();
    }
    return () => {
      // 모달이 닫힐 때 인터벌 정리
      intervalIds.current.forEach(clearInterval);
      intervalIds.current = [];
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
          <span>
            {msg}
            {/* <PlayCircleTwoTone style={{ marginRight: 8 }} />
            Loading user config successful
            <br />
            <PlayCircleTwoTone style={{ marginRight: 8 }} />
            Configuration is saved permanently.
            <br />
            <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
            Sensor setup validated
            <br />
            <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
            Connected to scanner lidar_1
            <br />
            <StopTwoTone style={{ marginRight: 8 }} twoToneColor="#f70000" />
            Could not load map public/maps/none
            <br />
            <StopTwoTone style={{ marginRight: 8 }} twoToneColor="#f70000" />
            Configuration specifies sensors/codeReader but the required
            functionality is not active because no license was found. */}
          </span>
        </Modal>
      </ConfigProvider>
    </>
  );
};

export default AutoTestModal;

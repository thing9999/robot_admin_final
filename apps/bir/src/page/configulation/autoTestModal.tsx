import React, { useEffect, useState, useRef } from "react";
import { Button, ConfigProvider, Modal } from "antd";
import {
  WarningTwoTone,
  CheckCircleTwoTone,
  SunFilled,
  ReloadOutlined,
  StopTwoTone,
  PlayCircleTwoTone,
  SyncOutlined,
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
    height: 420px !important; /* 메인 모달 높이 고정 */
  }
  .small-modal-content {
    border: 1px solid #333;
    padding: 16px;
    height: 240px !important; /* 작은 모달 전체 높이 */
  }
  .small-modal-body {
    height: 100px !important; /* 작은 모달 body 높이 */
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
  const [isSmallModalOpen, setIsSmallModalOpen] = useState(false); // 작은 모달 상태
  const intervalIds = useRef<NodeJS.Timeout[]>([]); // 인터벌 ID 저장
  const resolveRef = useRef<(value: unknown) => void>(); // Promise 해결 함수 저장
  const currentStepIndexRef = useRef<number>(0); // 현재 단계 인덱스 저장
  const updatedMsgRef = useRef<JSX.Element[]>([]); // 메시지 배열 저장
  const [estopSwitchStatus, setStopSwitchStatus] = useState("");

  const stepListOrgin = [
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
      success: "",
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

  const [stepList, setStepList] = useState(stepListOrgin);

  // handleSet을 컴포넌트 스코프에서 정의
  const handleSet = async () => {
    const key = "estop_switch_status";
    const value = "0";
    try {
      const response = await fetch("http://localhost:3000/set", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key, value }),
      });
      const data = await response.json();
      if (response.ok) {
        console.log(data.message);
      } else {
        console.log("Error: " + data.error);
      }
    } catch (error: any) {
      console.log("Error: " + error.message);
    }
  };

  const handleGet = async (key: string) => {
    try {
      const response = await fetch(
        `http://localhost:3000/get/estop_switch_status`
      );
      const data = await response.json();

      if (response.ok) {
        setStopSwitchStatus(data.value);
        setStepList((prevStepList) => {
          const updatedList = prevStepList.map((step, index) =>
            index === 2
              ? {
                  ...step,
                  success: String(data.value) === "1" ? "ok" : "fail",
                }
              : step
          );
          console.log("New stepList :::: ", updatedList);
          // 상태 업데이트 후 즉시 렌더링에 사용할 수 있도록 메시지 업데이트
          updatedMsgRef.current[2] = (
            <div key={updatedList[2].no}>
              <WarningTwoTone
                style={{ marginRight: 8 }}
                twoToneColor="#f5cb42"
              />
              {updatedList[2].title} {updatedList[2].success}
              <br />
            </div>
          );
          setMsg([...updatedMsgRef.current]);
          return [...updatedList];
        });
      } else {
        setStepList((prevStepList) => {
          const updatedList = prevStepList.map((step, index) =>
            index === 2 ? { ...step, success: "fail" } : step
          );
          console.log("New stepList (else) :::: ", updatedList);
          updatedMsgRef.current[2] = (
            <div key={updatedList[2].no}>
              <WarningTwoTone
                style={{ marginRight: 8 }}
                twoToneColor="#f5cb42"
              />
              {updatedList[2].title} {updatedList[2].success}
              <br />
            </div>
          );
          setMsg([...updatedMsgRef.current]);
          return updatedList;
        });
      }
    } catch (error: any) {
      console.error("Error: ", error.message);
      setStepList((prevStepList) => {
        const updatedList = prevStepList.map((step, index) =>
          index === 2 ? { ...step, success: "fail" } : step
        );
        console.log("New stepList (error) :::: ", updatedList);
        updatedMsgRef.current[2] = (
          <div key={updatedList[2].no}>
            <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
            {updatedList[2].title} {updatedList[2].success}
            <br />
          </div>
        );
        setMsg([...updatedMsgRef.current]);
        return updatedList;
      });
    }
  };

  // handleSmallModalOk 수정
  const handleSmallModalOk = async () => {
    setIsSmallModalOpen(false); // 작은 모달 닫기
    await handleGet("estop_switch_status"); // handleGet 실행 및 완료 대기
    if (resolveRef.current) {
      resolveRef.current(true); // Promise 해결
    }
  };

  const autoTestStep = () => {
    // 기존 인터벌 정리
    intervalIds.current.forEach(clearInterval);
    intervalIds.current = [];

    currentStepIndexRef.current = 0;
    updatedMsgRef.current = [];

    const processStep = async (stepIndex: number) => {
      if (stepIndex >= stepList.length) return; // 모든 단계 완료

      const step = { ...stepList[stepIndex] };

      // 초기 단계 메시지 설정
      updatedMsgRef.current[stepIndex] = (
        <div key={step.no}>
          <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
          {step.title}
        </div>
      );
      setMsg([...updatedMsgRef.current]);

      // step.no === 3인 경우 작은 모달 띄우기
      if (step.no === 3) {
        // 모든 인터벌 정지
        intervalIds.current.forEach(clearInterval);
        intervalIds.current = [];

        setIsSmallModalOpen(true);

        // 모달이 닫힐 때까지 기다리기
        await new Promise((resolve) => {
          resolveRef.current = resolve;
        });

        // 성공 메시지 표시
        updatedMsgRef.current[stepIndex] = (
          <div key={step.no}>
            <WarningTwoTone style={{ marginRight: 8 }} twoToneColor="#f5cb42" />
            {step.title} {stepList[stepIndex].success}
            <br />
          </div>
        );
        setMsg([...updatedMsgRef.current]);
        currentStepIndexRef.current++;
        processStep(currentStepIndexRef.current);
        return;
      }

      // 그 외 단계는 점 추가 로직 수행
      let dotCount = 0;
      let isSuccess = false;

      const dotInterval = setInterval(() => {
        if (dotCount < 30) {
          dotCount++;
          if (dotCount === 29) {
            isSuccess = true;
          }
          updatedMsgRef.current[stepIndex] = (
            <div key={step.no}>
              <WarningTwoTone
                style={{ marginRight: 8 }}
                twoToneColor="#f5cb42"
              />
              {step.title} {" . ".repeat(dotCount)}
            </div>
          );
          setMsg([...updatedMsgRef.current]);
        } else {
          clearInterval(dotInterval);
          updatedMsgRef.current[stepIndex] = (
            <div key={step.no}>
              <WarningTwoTone
                style={{ marginRight: 8 }}
                twoToneColor="#f5cb42"
              />
              {step.title} {" . ".repeat(29)} {step.success}
              <br />
            </div>
          );
          setMsg([...updatedMsgRef.current]);
          currentStepIndexRef.current++;
          processStep(currentStepIndexRef.current);
        }
      }, 130);
      intervalIds.current.push(dotInterval);
    };

    processStep(currentStepIndexRef.current);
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
          <span>{msg}</span>
        </Modal>

        {/* 작은 모달 (step.no === 3) */}
        <Modal
          title="Ems Signal Check"
          open={isSmallModalOpen}
          onOk={handleSmallModalOk}
          onCancel={handleSmallModalOk} // 취소 버튼도 동일하게 동작
          width={400}
          footer={[
            <div key="footer" className="small-modal-footer">
              <Button
                key="ok"
                type="primary"
                onClick={handleSmallModalOk}
                icon={<SyncOutlined spin />}
              >
                ems 버튼을 눌러주세요
              </Button>
            </div>,
          ]}
          classNames={{
            content: "small-modal-content",
            body: "small-modal-body",
          }}
        >
          <p style={{ fontWeight: "bold" }}>
            {stepList[2]?.title} 단계에서 확인이 필요합니다<br></br>Estop을
            누르고 확인버튼을 눌러주세요
          </p>
        </Modal>
      </ConfigProvider>
    </>
  );
};

export default AutoTestModal;

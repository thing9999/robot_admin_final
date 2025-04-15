import React, { useState } from "react";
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
    width: 100vh !important; /* 모달 너비 고정 */
    height: 41vh !important; /* 모달 높이 고정 */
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
          onCancel={onCancel}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              {<Button type="primary">AutoTest(재)실행</Button>}
              <CancelBtn />
            </>
          )}
        >
          <span>
            <PlayCircleTwoTone style={{ marginRight: 8 }} />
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
            functionality is not active because no license was found.
          </span>
        </Modal>
      </ConfigProvider>
    </>
  );
};

export default AutoTestModal;

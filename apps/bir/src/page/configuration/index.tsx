import React, { useState, useEffect } from "react";
import State from "./state";
import Conf from "./configuration";
import { FloatButton } from "antd";
import styled, { createGlobalStyle } from "styled-components";
import { CodeOutlined } from "@ant-design/icons";
import AutoTestModal from "./autoTestModal";

const ContentDiv = styled.div`
  padding: 64px 24px 24px 30px;
`;

export const Configuration = () => {
  // 모달의 표시 여부를 관리하는 상태
  const [isModalVisible, setIsModalVisible] = useState(false);

  // FloatButton 표시 여부를 관리하는 상태
  const [showFloatButton, setShowFloatButton] = useState(true);

  // 창 크기 감지
  useEffect(() => {
    const handleResize = () => {
      const windowWidth = window.innerWidth;
      const threshold = window.screen.width * 0.9; // 화면 너비의 90%
      setShowFloatButton(windowWidth > threshold); // 90% 초과 시 표시
    };

    // 초기 실행
    handleResize();

    // 리사이즈 이벤트 리스너 추가
    window.addEventListener("resize", handleResize);

    // 클린업
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // FloatButton 클릭 시 호출될 함수
  const handleAutoTestClick = () => {
    setIsModalVisible(true); // 모달 열기
  };

  // AutoTestmodal에서 호출할 함수
  const handleModalAction = () => {
    // 여기에 모달에서 실행할 로직 추가 (예: 테스트 실행, 데이터 처리 등)
    setIsModalVisible(false); // 예시로 모달 닫기
  };

  return (
    <>
      <AutoTestModal
        open={isModalVisible}
        onAction={handleModalAction}
        onCancel={() => setIsModalVisible(false)}
      />
      {showFloatButton && (
        <FloatButton
          description="AUTO TEST"
          shape="square"
          type="primary"
          icon={<CodeOutlined />}
          style={{
            position: "fixed", // 고정 위치 설정
            top: "100px", // 상단에서 20px 떨어짐
            right: "40px", // 우측에서 20px 떨어짐
            width: "100px",
            height: "60px",
            fontWeight: "bold",
            boxShadow: "none",
          }}
          onClick={handleAutoTestClick}
        />
      )}
      <ContentDiv>
        {/* <State /> */}
        <Conf />
      </ContentDiv>
    </>
  );
};

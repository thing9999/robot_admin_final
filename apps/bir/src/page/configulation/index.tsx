import React, { useState } from "react";
import State from "./state";
import Conf from "./configulation";
import { FloatButton } from "antd";
import styled, { createGlobalStyle } from "styled-components";
import { CodeOutlined } from "@ant-design/icons";
import AutoTestModal from "./autoTestModal";

const ContentDiv = styled.div`
  padding: 14px 24px 24px 24px;
`;

export const Configulation = () => {
  // 모달의 표시 여부를 관리하는 상태
  const [isModalVisible, setIsModalVisible] = useState(false);

  // FloatButton 클릭 시 호출될 함수
  const handleAutoTestClick = () => {
    console.log("FloatButton clicked");
    setIsModalVisible(true); // 모달 열기
  };

  // AutoTestmodal에서 호출할 함수
  const handleModalAction = () => {
    console.log("Action triggered from AutoTestmodal");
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
      <FloatButton
        description="AUTO TEST"
        shape="square"
        type="primary"
        icon={<CodeOutlined />}
        style={{
          position: "fixed", // 고정 위치 설정
          top: "114px", // 상단에서 20px 떨어짐
          right: "40px", // 우측에서 20px 떨어짐
          width: "100px",
          height: "60px",
          fontWeight: "bold",
        }}
        onClick={handleAutoTestClick}
      />
      <ContentDiv>
        {/* <State /> */}
        <Conf />
      </ContentDiv>
    </>
  );
};

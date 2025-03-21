import React from "react";
import { Breadcrumb, Layout, Menu, theme } from "antd";
import { Outlet } from "react-router";
import styled from "styled-components";
const { Header, Content, Footer } = Layout;

const items = Array.from({ length: 15 }).map((_, index) => ({
  key: index + 1,
  label: `nav ${index + 1}`,
}));

const ToolBox = styled.div`
  height: 50px;
  width: 500px;
  position: relative;
  border-radius: 5px;
  box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;
  background-color: #ffffff;
`;

const ToolWrap = styled.div`
  display: flex;
  position: fixed;
  bottom: 50px;
  left: calc(50% - 250px);
  z-index: 10;
`;

const LeftPannel = styled.div`
  display: flex;
  position: fixed;
  width: 240px;
  height: 100vh;
  border-right: 1px solid #dbdbdb;
  background-color: #fbfbfb;
  opacity: 1;
  z-index: 1;
  box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;
`;
const RightPannel = styled.div`
  display: flex;
  position: fixed;
  right: 0px;
  width: 240px;
  height: 100vh;
  border-left: 1px solid #dbdbdb;
  background-color: #fbfbfb;
  opacity: 1;
  z-index: 20;
  box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;
`;

/**
 * Todo를 반환하는 메소드
 * @param {object} children symbol()
 * @returns {object} TodoTemplate 객체
 */

const App: React.FC = (): React.ReactNode => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <Layout style={{ height: "100%" }}>
      <Header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 2,
          width: "100%",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div className="demo-logo" />
        <Menu
          theme="dark"
          mode="horizontal"
          defaultSelectedKeys={["2"]}
          items={items}
          style={{ flex: 1, minWidth: 0 }}
        />
      </Header>
      <LeftPannel>여기는 레이어의정보 점의 포지션등</LeftPannel>
      <Content style={{ height: "100%" }}>
        {/* <div style={{ width: "240px" }}></div> */}
        <div
          style={{
            background: colorBgContainer,
            height: "100%",
            width: "100%",
            // padding: 24,
            // marginLeft: "250px",
            borderRadius: borderRadiusLG,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Outlet />
        </div>
        <ToolWrap>
          {/* <ToolBox>
            여기는 툴바 아이콘 들어갈곳 입니다.( 누가 svg 주면 좋겠다... )
          </ToolBox> */}
        </ToolWrap>
      </Content>
      {/* <RightPannel>
        여기는 각 씬에대한정보 ( 워얼드 , 서브맵 , 서브맵의좌표 등등... )
      </RightPannel> */}
    </Layout>
  );
};

export default App;

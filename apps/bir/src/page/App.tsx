import React, { useEffect, useState } from "react";
import { Layout, Menu, theme, Button } from "antd";
import {
  BarChartOutlined,
  CloudOutlined,
  DashboardOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  GlobalOutlined,
  FireOutlined,
  DeploymentUnitOutlined,
} from "@ant-design/icons";
import { Outlet, Link } from "react-router";
import styled, { createGlobalStyle } from "styled-components";
import lglogo from "../assets/lglogo.png";
import { Provider } from "react-redux";
import store from "../store";

const { Header, Content, Footer, Sider } = Layout;

// 전역 스타일
const GlobalStyle = createGlobalStyle`
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    overflow: auto; /* 전체 스크롤 제거 */
  }
  #root {
    height: 100%;
  }
  /* 스크롤바 전체 영역 */
  ::-webkit-scrollbar {
    width: 10px;  /* 세로축 스크롤바 폭 너비 */
    height: 14px;  /* 가로축 스크롤바 폭 너비 */
  }
  /* 스크롤바 막대 */
  ::-webkit-scrollbar-thumb {
    background: #fff; /* 스크롤바 막대 색상 */
    border: 2px solid #1f4263; /* 스크롤바 막대 테두리 설정  */
    border-radius: 12px 12px 12px 12px;
  }
  /* 스크롤이 움직이는 뒷 배경 */
  ::-webkit-scrollbar-track {
    background: #fff; /* 스크롤바 뒷 배경 색상 1f4263 */
  }
`;

const leftItems = [
  {
    key: "1",
    label: <Link to="/map/editor?key=1">DASHBOARD</Link>,
    icon: <DashboardOutlined />,
  },
  {
    key: "2",
    label: <Link to="/configulation?key=2">CONFIGULATION</Link>,
    icon: <SettingOutlined />,
  },
  {
    key: "3",
    label: <Link to="/maps?key=3">MAPS</Link>,
    icon: <GlobalOutlined />,
  },
  // {
  //   key: "4",
  //   label: "ROUTES",
  //   icon: <FireOutlined />,
  // },
  // {
  //   key: "5",
  //   label: "NAVIGATION",
  //   icon: <DeploymentUnitOutlined />,
  // },
  {
    key: "6",
    label: <Link to="/diagnosis?key=6">DIAGNOSIS</Link>,
    icon: <BarChartOutlined />,
  },
  {
    key: "7",
    label: <Link to="/update?key=7">UPDATE SW</Link>,
    icon: <CloudOutlined />,
  },
];

const TitleDiv = styled.div`
  display: flex;
  align-items: flex-end; /* 텍스트를 아래로 정렬 */
  height: 100px; /* div 높이 설정 (필요에 따라 조정) */
  color: #ffffff;
  padding-left: 20px;
  font-weight: bold;
  font-size: 20px;
`;

const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  paddingLeft: "10px",
  position: "fixed",
  width: "100%",
  height: "64px",
  zIndex: 1,
};

const footerStyle: React.CSSProperties = {
  textAlign: "center",
  color: "#fff",
  backgroundColor: "#4096ff",
};

const sliderStyle: React.CSSProperties = {
  paddingTop: "20px",
  height: "100%",
  position: "fixed",
  top: 64,
  bottom: 64,
  width: 200,
  zIndex: 1,
};

const menuStyle: React.CSSProperties = {
  fontWeight: "bold",
  height: "100%",
};

const App: React.FC = (): React.ReactNode => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const [collapsed, setCollapsed] = useState(false);

  const contentStyle: React.CSSProperties = {
    minHeight: "calc(100vh - 64px)",
    marginTop: 64,
    background: "#fff",
    marginLeft: collapsed ? 80 : 200, // Sider 접힌 상태: 80px, 펼친 상태: 200px
    transition: "margin-left 0.2s", // 부드러운 전환 효과 추가
  };

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  const queryParams = new URLSearchParams(window.location.search);
  const key = String(queryParams.get("key"));

  useEffect(() => {}, []);

  return (
    <Provider store={store}>
      <GlobalStyle />
      <Layout style={{ minHeight: "100vh" }}>
        <Header style={headerStyle}>
          <div style={{ paddingTop: "22px" }}>
            <img src={lglogo} alt="logo image" height="220" />
          </div>
          <TitleDiv>LGE ROBOT</TitleDiv>
        </Header>
        <Layout
          style={{
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Sider
            breakpoint="lg"
            style={sliderStyle}
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
          >
            <div className="demo-logo-vertical" />
            <Button
              type="primary"
              onClick={toggleCollapsed}
              style={{ margin: 16 }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </Button>
            <Menu
              theme="dark"
              mode="inline"
              style={menuStyle}
              defaultSelectedKeys={[key]}
              items={leftItems}
              inlineCollapsed={collapsed}
            />
          </Sider>
          <Content style={contentStyle}>
            <Outlet />
          </Content>
        </Layout>
        {/* <Footer style={footerStyle}>LGE Lidar-LOC</Footer> */}
      </Layout>
    </Provider>
  );
};

export default App;

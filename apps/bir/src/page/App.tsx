import React, { useEffect, useState } from "react";
import { Breadcrumb, Layout, Menu, theme, MenuProps, Button } from "antd";
import {
  AppstoreOutlined,
  BarChartOutlined,
  CloudOutlined,
  ShopOutlined,
  TeamOutlined,
  UploadOutlined,
  UserOutlined,
  VideoCameraOutlined,
  DashboardOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import { Outlet, Link, useLocation } from "react-router";
import styled, { createGlobalStyle } from "styled-components";
import lglogo from "../assets/lglogo.png";

const { Header, Content, Footer, Sider } = Layout;

// 전역 스타일로 기본 마진 초기화 및 전체 스크롤 제거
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
`;

const leftItems = [
  {
    key: "1",
    label: <Link to="/map/editor?key=1">DASHBOARD</Link>,
    icon: <DashboardOutlined />,
  },
  {
    key: "2",
    label: <Link to="/conf/configulation?key=2">CONFIGULATION</Link>,
    icon: <SettingOutlined />,
  },
  {
    key: "3",
    label: "MAPS",
    icon: <GlobalOutlined />,
  },
  {
    key: "4",
    label: "DIAGNOSIS",
    icon: <BarChartOutlined />,
  },
  {
    key: "5",
    label: "UPDATE SW",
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

/**
 * Todo를 반환하는 메소드
 * @param {object} children symbol()
 * @returns {object} TodoTemplate 객체
 */

const App: React.FC = (): React.ReactNode => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const [collapsed, setCollapsed] = useState(false);

  const contentStyle: React.CSSProperties = {
    paddingLeft: 24,
    paddingRight: 24,
    paddingBottom: 24,
    paddingTop: 24,
    minHeight: "calc(100vh - 64px)",
    marginTop: 64,
    background: "#fff",
    marginLeft: collapsed ? 80 : 200, // Sider 접힌 상태: 80px, 펼친 상태: 200px
    transition: "margin-left 0.2s", // 부드러운 전환 효과 추가
  };

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  const [queryKey, setQueryKey] = useState<string>("1");

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const key = String(queryParams.get("key"));
    setQueryKey(key);
  }, []);

  return (
    <>
      <GlobalStyle />
      <Layout style={{ minHeight: "100vh" }}>
        <Header style={headerStyle}>
          <div style={{ paddingTop: "22px" }}>
            <img src={lglogo} alt="logo image" height="220" />
          </div>
          <TitleDiv>LGE LiDAR-LOC</TitleDiv>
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
              defaultSelectedKeys={[queryKey]}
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
    </>
  );
};

export default App;

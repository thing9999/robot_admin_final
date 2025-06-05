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
  BranchesOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { Outlet, Link } from "react-router";
import styled from "styled-components";
import lglogo from "../assets/lglogo.png";
import { Provider } from "react-redux";
import store from "../store";

const { Header, Content, Footer, Sider } = Layout;

const leftItems = [
  {
    key: "1",
    label: <Link to="/map/editor">DASHBOARD</Link>,
    icon: <DashboardOutlined />,
  },
  {
    key: "2",
    label: <Link to="/configuration">CONFIGURATION</Link>,
    icon: <SettingOutlined />,
  },
  {
    key: "3",
    label: <Link to="/maps">MAPS</Link>,
    icon: <GlobalOutlined />,
  },
  {
    key: "4",
    label: "ROUTES",
    icon: <BranchesOutlined />,
  },
  {
    key: "5",
    label: "NAVIGATION",
    icon: <SendOutlined />,
  },
  {
    key: "6",
    label: <Link to="/diagnosis">DIAGNOSIS</Link>,
    icon: <BarChartOutlined />,
  },
  {
    key: "7",
    label: <Link to="/update">UPDATE SW</Link>,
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

  return (
    <Provider store={store}>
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
              items={leftItems}
              inlineCollapsed={collapsed}
            />
          </Sider>
          <Content style={contentStyle}>
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Provider>
  );
};

export default App;

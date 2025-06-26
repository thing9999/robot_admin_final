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
  BranchesOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { Outlet, Link, useLocation } from "react-router";
import styled from "styled-components";
import lglogo from "../assets/lglogo.png";
import { Provider } from "react-redux";
import store from "../store";
import LiveCanvas from "@common/live-canvas";

const { Header, Content, Footer, Sider } = Layout;

const leftItems = [
  {
    key: "1",
    label: <Link to="/dashboard">DASHBOARD</Link>,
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
    label: <Link to="/routes">ROUTES</Link>,
    icon: <BranchesOutlined />,
  },
  {
    key: "5",
    label: <Link to="/navi">NAVIGATION</Link>,
    icon: <SendOutlined />,
  },
  {
    key: "6",
    label: <Link to="/diagnosis">DIAGNOSIS</Link>,
    icon: <BarChartOutlined />,
  },
  {
    key: "7",
    label: <Link to="/update">UPDATE&nbsp;SW</Link>,
    icon: <CloudOutlined />,
  },
];

const TitleDiv = styled.div`
  display: flex;
  align-items: center;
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
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const contentStyle: React.CSSProperties = {
    minHeight: "calc(100vh - 64px)",
    // marginTop: 64,
    background: "#fff",
    marginLeft:
      location.pathname.includes("dashboard") ||
      location.pathname.includes("routes") ||
      location.pathname.includes("maps")
        ? 0
        : collapsed
        ? 80
        : 200, // dashboard 경로일 때만 marginLeft 적용
    transition: "margin-left 0.2s", // 부드러운 전환 효과 추가
  };

  const [mode, setMode] = useState("");

  useEffect(() => {
    if (location.pathname.includes("dashboard")) {
      setMode("db");
    }
    if (location.pathname.includes("map")) {
      setMode("map");
    }
    if (location.pathname.includes("routes")) {
      setMode("routes");
    }
  }, []);

  return (
    <Provider store={store}>
      <Layout style={{ minHeight: "100vh" }}>
        <Header style={headerStyle}>
          <TitleDiv>LGE ROBOT</TitleDiv>
        </Header>
        <Layout>
          {/* <div
            style={{
              width: "160px",
              position: "fixed",
              left: "20px",
              top: "100px",
              zIndex: 100,
              borderRadius: "10px",
              backgroundColor: "#6B7280",
              color: "#ffffff",
              padding: "20px",
              boxShadow:
                "6px 6px 12px rgba(0, 0, 0, 0.3) -4px -4px 8px rgba(255, 255, 255, 0.2)",
            }}
          >
            {leftItems.map((li, idx) => {
              return (
                <>
                  <div
                    key={`x_${idx}`}
                    style={{
                      float: "left",
                      display: "flex",
                      padding: "10px 0 10px 0",
                    }}
                  >
                    {li.icon}&nbsp;
                    <span style={{ color: "#000000" }}>{li.label}</span>
                  </div>
                </>
              );
            })}
          </div> */}

          <Sider
            breakpoint="lg"
            style={sliderStyle}
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
          >
            <div className="demo-logo-vertical" />
            {/* <Button
              type="primary"
              onClick={toggleCollapsed}
              style={{ margin: 16 }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </Button> */}
            <Menu
              theme="dark"
              mode="inline"
              style={menuStyle}
              items={leftItems}
              // inlineCollapsed={collapsed}
            />
          </Sider>

          <Content style={contentStyle}>
            <div
              style={{
                display:
                  location.pathname.includes("dashboard") ||
                  location.pathname.includes("routes") ||
                  location.pathname.includes("maps")
                    ? "block"
                    : "none",
              }}
            >
              <LiveCanvas mode={mode} />
            </div>

            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Provider>
  );
};

export default App;

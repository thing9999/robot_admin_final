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
  z-index: 20;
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
`;

const Topic: React.FC = () => {
  return (
    <Layout style={{ height: "100%" }}>
      <Outlet />
    </Layout>
  );
};

export default Topic;

import React from "react";
import styled, { createGlobalStyle } from "styled-components";
import Update from "./update";

const ContentDiv = styled.div`
  padding: 64px 24px 24px 230px;
`;

const MainDiv = styled.div`
  padding-left: 180px;
`;

export const UpdateMain = () => {
  return (
    <>
      <ContentDiv>
        <Update />
      </ContentDiv>
    </>
  );
};

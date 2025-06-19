import React from "react";
import styled, { createGlobalStyle } from "styled-components";
import Update from "./update";

const ContentDiv = styled.div`
  padding: 14px 24px 24px 24px;
`;

const MainDiv = styled.div`
  padding-left: 180px;
`;

export const UpdateMain = () => {
  return (
    <MainDiv>
      <ContentDiv>
        <Update />
      </ContentDiv>
    </MainDiv>
  );
};

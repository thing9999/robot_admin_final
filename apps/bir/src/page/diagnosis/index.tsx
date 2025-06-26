import React from "react";
import styled, { createGlobalStyle } from "styled-components";
import Diagnosis from "./diagnosis";

const ContentDiv = styled.div`
  padding: 64px 24px 24px 30px;
`;

export const DiagnosisMain = () => {
  return (
    <>
      <ContentDiv>
        <Diagnosis />
      </ContentDiv>
    </>
  );
};

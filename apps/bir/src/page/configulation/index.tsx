import React from "react";
import State from "./state";
import Conf from "./configulation";
import styled, { createGlobalStyle } from "styled-components";

const ContentDiv = styled.div`
  padding: 14px 24px 24px 24px;
`;

export const Configulation = () => {
  return (
    <ContentDiv>
      {/* <State /> */}
      <Conf />
    </ContentDiv>
  );
};

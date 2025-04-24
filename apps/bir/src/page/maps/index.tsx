import React from "react";
import styled, { createGlobalStyle } from "styled-components";
import Maps from "./maps";

const ContentDiv = styled.div`
  padding: 14px 24px 24px 24px;
`;

export const MapsMain = () => {
  return (
    <>
      <ContentDiv>
        <Maps />
      </ContentDiv>
    </>
  );
};

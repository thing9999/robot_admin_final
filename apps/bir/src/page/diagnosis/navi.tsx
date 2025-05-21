import React, { useEffect } from "react";

// Props 인터페이스 정의
interface NaviProps {
  naviFilePath: string;
}

export default function navi({ naviFilePath }: NaviProps) {
  useEffect(() => {
    // if (filePath) {
    console.log("naviFilePath ::::: ", naviFilePath);
    // }
  }, [naviFilePath]);
  return <>Navi</>;
}

import { useEffect } from "react";
import "./global.css";
import Main from "./main";
import { App as AntdApp } from "antd";

function Slam({ mode }: { mode: string }) {
  useEffect(() => {
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    return window.addEventListener("contextmenu", (e) => e.preventDefault());
  }, []);
  return (
    <>
      <AntdApp>
        <Main mode={mode} />
      </AntdApp>
    </>
  );
}

export default Slam;

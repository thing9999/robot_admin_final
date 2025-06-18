import { useEffect } from "react";
import "./global.css";
import Main from "./main";

function Slam({ mode }: { mode: string }) {
  useEffect(() => {
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    return window.addEventListener("contextmenu", (e) => e.preventDefault());
  }, []);
  return (
    <>
      <Main env={import.meta.env} mode={mode} />
    </>
  );
}

export default Slam;

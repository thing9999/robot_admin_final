import { useEffect } from "react";
import "./global.css";
import Main from "./main";
import storage from "redux-persist/lib/storage";
import { Overlayer } from "./overlayer";

function Slam() {
  useEffect(() => {
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    return window.addEventListener("contextmenu", (e) => e.preventDefault());
  }, []);
  return (
    <>
      <Overlayer />
      <Main env={import.meta.env} />
    </>
  );
}

export default Slam;

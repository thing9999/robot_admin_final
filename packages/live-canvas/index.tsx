import { useEffect } from "react";
import "./global.css";
import Main from "./main";
import storage from "redux-persist/lib/storage";

function Slam() {
  useEffect(() => {
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    return window.addEventListener("contextmenu", (e) => e.preventDefault());
  }, []);
  return <Main />;
}

export default Slam;

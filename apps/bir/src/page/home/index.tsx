import React from "react";
import { Link } from "react-router";

export const Home = () => {
  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <div>todo loding fade in lg logo</div>
        <br />
        <Link to="/map/editor">
          <button>go main</button>
        </Link>
      </div>
    </>
  );
};

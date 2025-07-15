import { useState } from "react";
import { Button, Popconfirm } from "antd";
import { Card } from "../card";
import { InitPoseCard } from "./init-pose-card";

export const MapSaveCard = () => {
  const [mapName, setMapName] = useState("");

  return (
    <Card style={{ flexDirection: "column" }}>
      <h3>Save map</h3>
      <div style={{ width: "100%", display: "flex" }}>
        <input
          type="text"
          onChange={(e) => setMapName(e.target.value)}
          placeholder="맵 이름 입력"
          style={{ width: "100%", marginBottom: "10px", padding: "5px" }}
        />
        &nbsp;
        <Button
          onClick={() => {
            fetch(
              `http://${import.meta.env.VITE_SERVER_MQ}/save_map?map=${mapName}`
            );
          }}
          style={{ padding: "5px 10px" }}
        >
          Save
        </Button>
        {"  "} &nbsp;
        <Popconfirm
          placement="top"
          title="새로 만드시겠습니까?"
          okText="Yes"
          cancelText="No"
          onConfirm={() => {
            fetch(`http://${import.meta.env.VITE_SERVER_MQ}/new_map`);
          }}
        >
          <Button style={{ padding: "5px 10px" }}>New</Button>
        </Popconfirm>
      </div>
      <div
        style={{ display: "flex", gap: "10px", justifyContent: "center" }}
      ></div>
      <br />
      <InitPoseCard />
    </Card>
  );
};

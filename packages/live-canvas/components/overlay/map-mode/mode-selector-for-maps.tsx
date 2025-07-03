import { Radio } from "antd";
import { Card } from "../card";
import FileListModal from "../modal/file-list-modal";
import { useState } from "react";

const options = [
  { label: "Localization", value: "localization" },
  { label: "Mapping", value: "mapping" },
  { label: "Update", value: "update" },
];

export const ModeSelectorForMaps = () => {
  const [modeStatus, setModeStatus] = useState("Mapping");
  return (
    <Card style={{ flexDirection: "column", padding: "20px" }}>
      <div style={{ width: "100%" }}>
        <Radio.Group
          options={options}
          defaultValue={modeStatus}
          optionType="button"
          buttonStyle="solid"
          style={{ width: "100%", textAlign: "center" }}
          onChange={(m) => {
            setModeStatus(m.target.value.toLowerCase());
          }}
        />
      </div>
      <br />
      <div
        style={{ justifyContent: "space-around", display: "flex", flexGrow: 1 }}
      >
        <FileListModal mode={modeStatus} />
      </div>
    </Card>
  );
};

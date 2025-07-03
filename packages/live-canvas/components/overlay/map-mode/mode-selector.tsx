import { Radio } from "antd";
import { Card } from "../card";
import FileListModal from "../modal/file-list-modal";

const options = [
  { label: "Localization", value: "Localization" },
  { label: "Mapping", value: "Mapping" },
  { label: "Dropdown", value: "Dropdown" },
];

export const ModeSelector = () => (
  <Card style={{ flexDirection: "column", padding: "20px" }}>
    <div>
      <Radio.Group
        options={options}
        defaultValue="Mapping"
        optionType="button"
        buttonStyle="solid"
        style={{ width: "100%", textAlign: "center" }}
      />
    </div>
    <br />
    <div
      style={{ justifyContent: "space-around", display: "flex", flexGrow: 1 }}
    >
      <FileListModal />
    </div>
  </Card>
);

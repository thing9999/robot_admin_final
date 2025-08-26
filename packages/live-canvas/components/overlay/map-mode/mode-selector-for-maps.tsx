import { Radio } from "antd";
import { Card } from "../card";
import FileListModal from "../modal/file-list-modal";
import { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { FileModeAtom } from "../../../state/display";

/**
 * 맵 모드 선택 옵션들
 * Localization, Mapping, Update 모드를 정의합니다.
 */
const options = [
  { label: "Localization", value: "localization" },
  { label: "Mapping", value: "mapping" },
  { label: "Update", value: "update" },
];

export const ModeSelectorForMaps = () => {
  const [fileMode, setFileMode] = useAtom(FileModeAtom);
  useEffect(() => {
    setFileMode("mapping");
  }, []);

  return (
    <Card style={{ flexDirection: "column", padding: "20px" }}>
      <div style={{ width: "100%" }}>
        <Radio.Group
          options={options}
          defaultValue={fileMode}
          optionType="button"
          buttonStyle="solid"
          style={{ width: "100%", textAlign: "center" }}
          onChange={(m) => {
            setFileMode(m.target.value.toLowerCase());
          }}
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
};

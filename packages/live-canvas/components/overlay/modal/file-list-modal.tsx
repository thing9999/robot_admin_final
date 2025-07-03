import React, { useEffect, useState } from "react";
import { Button, Modal, Select } from "antd";
import { ReloadOutlined } from "@ant-design/icons";

const FileListModal = ({ mode }: { mode: string }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filesList, setFilesList] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>("");
  const getFileList = async () => {
    const res = await fetch(`http://${import.meta.env.VITE_SERVER_MQ}/list`);
    const data = await res.json();
    setFilesList(data.files);
  };

  // const showModal = () => {
  //   getFileList();
  //   setIsModalOpen(true);
  // };

  const requestOpenFile = () => {
    const requestFile = async () => {
      if (!selectedFile) {
        alert("파일을 선택해주세요.");
      }
      if (mode === "pick") {
        await fetch(
          `http://${import.meta.env.VITE_SERVER_MQ}/pick?fname=${selectedFile}`
        );
      }
      if (mode !== "pick") {
        // console.log({
        //   mode: mode,
        //   map_url: selectedFile,
        // });
        await fetch(
          `http://${import.meta.env.VITE_SERVER_MQ}/slam_info?info=${JSON.stringify(
            {
              mode: mode,
              map_url: selectedFile,
            }
          )}`
        );
      }
    };
    requestFile();
  };

  useEffect(() => {
    getFileList();
  }, []);

  return (
    <>
      <Select
        showSearch
        placeholder="Select a file"
        optionFilterProp="label"
        style={{ width: "241px", textOverflow: "ellipsis" }}
        onChange={(e) => {
          setSelectedFile(e);
        }}
        // onSearch={onSearch}
        options={
          filesList &&
          filesList.map((f) => {
            return { value: f, label: f };
          })
        }
      />
      <Button
        onClick={() => {
          getFileList();
        }}
      >
        <ReloadOutlined />
      </Button>
      <Button
        onClick={() => {
          requestOpenFile();
        }}
      >
        ok
      </Button>
    </>
  );
};

export default FileListModal;

import React, { useEffect, useState } from "react";
import { Button, Modal, Select } from "antd";

const FileListModal: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filesList, setFilesList] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>("");
  const getFileList = async () => {
    const res = await fetch(`http://${import.meta.env.VITE_SERVER_MQ}/list`);
    const data = await res.json();
    setFilesList(data.files);
  };

  const showModal = () => {
    getFileList();
    setIsModalOpen(true);
  };

  const requestOpenFile = () => {
    const requestFile = async () => {
      if (!selectedFile) {
        alert("파일을 선택해주세요.");
      }
      const res = await fetch(
        `http://${import.meta.env.VITE_SERVER_MQ}/pick?fname=${selectedFile}`
      );
      const data = await res.json();
    };
    requestFile();
  };

  // const handleOk = () => {
  //   setIsModalOpen(false);
  // };

  // const handleCancel = () => {
  //   setIsModalOpen(false);
  // };

  useEffect(() => {
    getFileList();
  }, []);

  return (
    <>
      <Select
        showSearch
        placeholder="Select a file"
        optionFilterProp="label"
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
      <button
        onClick={() => {
          requestOpenFile();
        }}
      >
        파일 선택
      </button>
      {/* <Modal
        title="File List"
        closable={{ "aria-label": "Custom Close Button" }}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        {filesList.length === 0 ? (
          <div>no files</div>
        ) : (
          filesList.map((raw) => {
            return (
              <button key={raw} onClick={() => requestOpenFile(raw)}>
                {raw}
              </button>
            );
          })
        )}
      </Modal> */}
    </>
  );
};

export default FileListModal;

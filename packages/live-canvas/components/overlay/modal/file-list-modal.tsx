import React, { useEffect, useState } from "react";
import { Button, Modal, Select } from "antd";

const FileListModal: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filesList, setFilesList] = useState<string[]>([]);

  const getFileList = async () => {
    const res = await fetch(`http://${import.meta.env.VITE_SERVER_MQ}/list`);
    const data = await res.json();
    setFilesList(data.files);
  };

  const showModal = () => {
    getFileList();
    setIsModalOpen(true);
  };

  const requestOpenFile = (filename: string) => {
    const requestFile = async () => {
      const res = await fetch(
        `http://10.231.181.187:3000/pick&fname=${filename}`
      );
      const data = await res.json();
    };
    requestFile();
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    console.log(import.meta.env.VIITE_SERVER_MQ);
    getFileList();
  }, []);

  return (
    <>
      <Button type="primary" onClick={showModal}>
        파일 목록 보기
      </Button>
      <Select
        showSearch
        placeholder="Select a person"
        optionFilterProp="label"
        // onChange={onChange}
        // onSearch={onSearch}
        options={
          filesList &&
          filesList.map((f) => {
            return { value: f.name, label: f.name };
          })
        }
      />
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

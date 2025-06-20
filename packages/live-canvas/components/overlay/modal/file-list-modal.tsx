import React, { useState } from "react";
import { Button, Modal } from "antd";

const FileListModal: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filesList, setFilesList] = useState<string[]>([]);

  const showModal = () => {
    fetch("http://localhost:3000/list").then((res) => {
      setFilesList([...setFilesList?.data?.files]);
    });
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <Button type="primary" onClick={showModal}>
        Open Modal
      </Button>
      <Modal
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
            return <div>{raw}</div>;
          })
        )}
      </Modal>
    </>
  );
};

export default FileListModal;

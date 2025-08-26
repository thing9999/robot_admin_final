import React, { useEffect, useRef, useState } from "react";
import { Button, Modal, Select } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useAtom } from "jotai";
import { FileModeAtom } from "../../../state/display";

/**
 * 파일 리스트 모달 컴포넌트
 * 서버에서 파일 목록을 가져와서 선택할 수 있는 UI를 제공합니다.
 * @param {Object} props - 컴포넌트 props
 * @param {string} props.mode - 모드 ("pick" 또는 기타)
 * @returns {JSX.Element} 파일 리스트 모달 컴포넌트
 */
const FileListModal = ({ mode }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filesList, setFilesList] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>("");

  /**
   * 서버에서 파일 목록을 가져오는 함수
   */
  const getFileList = async () => {
    const res = await fetch(`http://${import.meta.env.VITE_SERVER_MQ}/list`);
    const data = await res.json();
    setFilesList(data.files);
  };

  const [fileMode, setFileMode] = useAtom(FileModeAtom);

  /**
   * 선택된 파일을 서버에 요청하는 함수
   * 모드에 따라 다른 API 엔드포인트를 호출합니다.
   */
  const requestOpenFile = () => {
    const requestFile = async () => {
      if (mode === "pick") {
        await fetch(
          `http://${import.meta.env.VITE_SERVER_MQ}/pick?fname=${selectedFile}`
        );
      } else {
        // console.log({
        //   mode: mode,
        //   map_url: selectedFile,
        // });
        await fetch(
          `http://${import.meta.env.VITE_SERVER_MQ}/slam_info?info=${JSON.stringify(
            {
              mode: fileMode,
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

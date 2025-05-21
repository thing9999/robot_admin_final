import React from "react";
import { Space, Button, Upload, Popconfirm } from "antd";
import {
  CloudUploadOutlined,
  CloudDownloadOutlined,
  CloudOutlined,
} from "@ant-design/icons";

export default function UpDownload() {
  return (
    <>
      <Space>
        <Upload>
          <Button icon={<CloudUploadOutlined />} type="primary" size="large">
            Upload Config File
          </Button>
        </Upload>
        <Button icon={<CloudDownloadOutlined />} type="primary" size="large">
          Download Config
        </Button>
        <Popconfirm
          title="Example 파일을 다운로드 하시겠습니까?"
          okText="Yes"
          cancelText="No"
        >
          <Button icon={<CloudOutlined />} type="primary" size="large">
            Example Config
          </Button>
        </Popconfirm>
      </Space>
    </>
  );
}

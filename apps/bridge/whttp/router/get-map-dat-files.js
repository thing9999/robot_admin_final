const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const TARGET_FOLDER = process.env.MAP_DAT_PATH;

      const mapPath = [];

      // 폴더 내 파일 및 폴더 목록 읽기
      const items = await fs.readdir(TARGET_FOLDER, { withFileTypes: true });

      // 폴더만 필터링하여 처리
      for (const item of items) {
        if (item.isDirectory()) {
          const folderPath = path.join(TARGET_FOLDER, item.name);
          // 해당 폴더 내 파일 목록 읽기
          const files = await fs.readdir(folderPath, { withFileTypes: true });
          // .dat 확장자 파일 찾기
          for (const file of files) {
            if (file.isFile() && path.extname(file.name) === ".dat") {
              // 폴더명/파일명 형식으로 mapPath에 추가
              mapPath.push(`${item.name}/${file.name}`);
            }
          }
        }
      }

      // JSON 응답
      res.json({
        success: true,
        data: { mapPath },
      });
    } catch (error) {
      console.error("Error reading directory:", error);
      res.json({
        success: false,
        data: { mapPath: [] },
        error: "Failed to read directory",
        message: error.message,
      });
    }
  });
  return router;
};

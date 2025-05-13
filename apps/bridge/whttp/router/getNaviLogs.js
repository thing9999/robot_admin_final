const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { startDate, endDate } = req.query; // 쿼리 파라미터 추출

      //   const TARGET_FOLDER = "/home/drobot/.ros/navibag";
      const TARGET_FOLDER = "~/.ros/navibag";
      //   const TARGET_FOLDER = "C:\\Users\\decurd\\Documents\\navibag"; // 실제 경로

      // 폴더 내 파일 및 폴더 목록 읽기
      const items = await fs.readdir(TARGET_FOLDER, { withFileTypes: true });

      // 하위 폴더만 필터링
      let subfolders = items
        .filter((item) => item.isDirectory())
        .map((item) => item.name);

      // 날짜 형식을 파싱하여 비교하는 함수 (폴더형식 : ros2bag_2024-02-21.18_43_29)
      const parseFolderDate = (folderName) => {
        const datePart = folderName
          .replace("ros2bag_", "")
          .replace(/\./g, " ")
          .replace(/_/g, ":");
        return new Date(datePart);
      };

      // startDate와 endDate를 기준으로 subfolders 필터링
      let filteredSubfolders = subfolders;
      if (startDate || endDate) {
        filteredSubfolders = subfolders.filter((folder) => {
          const folderDate = parseFolderDate(folder);
          const start = startDate ? new Date(startDate) : new Date(0); // startDate 없으면 최소 날짜
          const end = endDate ? new Date(endDate) : new Date(); // endDate 없으면 현재 날짜
          return folderDate >= start && folderDate <= end;
        });
      }

      // 각 하위 폴더에서 .db3 파일 정보 수집
      const db3Files = [];
      for (const subfolder of filteredSubfolders) {
        const subfolderPath = path.join(TARGET_FOLDER, subfolder);
        const subfolderItems = await fs.readdir(subfolderPath, {
          withFileTypes: true,
        });

        // .db3 확장자 파일만 필터링
        const db3FilesInSubfolder = subfolderItems
          .filter(
            (item) =>
              item.isFile() && path.extname(item.name).toLowerCase() === ".db3"
          )
          .map(async (item) => {
            const filePath = path.join(subfolderPath, item.name);
            const stats = await fs.stat(filePath);
            return {
              subfolder: subfolder,
              fileName: item.name,
              fullPath: filePath,
              size: stats.size,
              created: stats.birthtime,
              modified: stats.mtime,
            };
          });

        // Promise.all로 모든 파일 정보 수집
        const resolvedFiles = await Promise.all(db3FilesInSubfolder);
        db3Files.push(...resolvedFiles);
      }

      // JSON 응답
      res.json({
        success: true,
        subfolders: filteredSubfolders,
        db3Files: db3Files,
      });
    } catch (error) {
      console.error("Error reading directory:", error);
      res.status(500).json({
        success: false,
        error: "Failed to read directory",
        message: error.message,
      });
    }
  });
  return router;
};

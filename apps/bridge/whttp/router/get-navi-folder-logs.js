const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { startDate, endDate } = req.query; // 쿼리 파라미터 추출

      const TARGET_FOLDER = process.env.LOG_NAVILOG_PATH;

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

      // 각 폴더의 용량, 파일 정보, 생성일 계산
      const subfolderDetails = await Promise.all(
        filteredSubfolders.map(async (folder) => {
          const folderPath = path.join(TARGET_FOLDER, folder);
          const folderStats = await fs.stat(folderPath); // 폴더의 stat 정보 가져오기
          const files = await fs.readdir(folderPath, { withFileTypes: true });

          // 폴더 내 파일 정보 수집
          let totalSize = 0;
          const fileDetails = await Promise.all(
            files
              .filter((item) => item.isFile()) // 파일만 필터링
              .map(async (file) => {
                const filePath = path.join(folderPath, file.name);
                const stats = await fs.stat(filePath);
                totalSize += stats.size; // 폴더의 총 용량에 파일 크기 추가
                return {
                  fileName: file.name,
                  size: stats.size, // 바이트 단위
                  created: stats.birthtime.toISOString(), // 파일 생성 시간
                };
              })
          );

          return {
            folderName: folder,
            folderPath: folderPath,
            totalSize, // 폴더의 총 용량 (바이트)
            created: folderStats.birthtime.toISOString(), // 폴더 생성 시간
            files: fileDetails, // 파일 정보 배열
          };
        })
      );

      // 생성일 기준 내림차순 정렬
      subfolderDetails.sort((a, b) => {
        return new Date(b.created) - new Date(a.created); // 최신 날짜가 먼저 오도록
      });

      // JSON 응답
      res.json({
        success: true,
        subfolders: subfolderDetails,
      });
    } catch (error) {
      console.error("Error reading directory:", error);
      res.json({
        success: false,
        message: error.message,
      });
      //   res.status(500).json({
      //     success: false,
      //     error: "Failed to read directory",
      //     message: error.message,
      //   });
    }
  });
  return router;
};

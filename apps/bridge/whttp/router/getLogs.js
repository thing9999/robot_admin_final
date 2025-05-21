const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path"); // path 모듈 추가
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { startDate, endDate } = req.query; // 쿼리 파라미터 추출

      const TARGET_FOLDER = process.env.SERVER_MICOMLOG_PATH;

      // 폴더 내 파일 목록 읽기
      const files = await fs.readdir(TARGET_FOLDER);

      // 파일 정보 배열 생성 (amr_logger_로 시작하는 파일만 필터링)
      const fileDetails = await Promise.all(
        files
          .filter((file) => file.startsWith("amr_logger_")) // amr_logger_로 시작하는 파일만 선택
          .map(async (file) => {
            const filePath = path.join(TARGET_FOLDER, file);
            const stats = await fs.stat(filePath);

            return {
              fileName: file,
              fullPath: filePath,
              isDirectory: stats.isDirectory(),
              size: stats.size,
              modified: stats.mtime,
              created: stats.ctime,
            };
          })
      );

      // startDate와 endDate로 파일 필터링
      let filteredFiles = fileDetails;
      if (startDate || endDate) {
        filteredFiles = fileDetails.filter((file) => {
          const modifiedDate = new Date(file.modified);
          const start = startDate ? new Date(startDate) : new Date(0); // startDate 없으면 최소 날짜
          const end = endDate ? new Date(endDate) : new Date(); // endDate 없으면 현재 날짜

          return modifiedDate >= start && modifiedDate <= end;
        });
      }

      // JSON 응답
      res.json({
        success: true,
        files: filteredFiles,
      });
    } catch (error) {
      console.error("Error reading directory:", error);
      res.json({
        success: false,
        message: error.message,
      });
      // res.status(500).json({
      //   success: false,
      //   error: "Failed to read directory",
      //   message: error.message,
      // });
    }
  });
  return router;
};

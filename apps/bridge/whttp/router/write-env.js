const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.post("/", async (req, res) => {
    try {
      const { filePath, fileName, jsonData } = req.body;

      // 입력값 검증
      if (!filePath || !fileName || !jsonData) {
        return res.status(400).json({
          success: false,
          message: "filePath, fileName, and jsonData are required",
        });
      }

      // 안전한 파일 경로 생성
      const safeFilePath = path.join(filePath, fileName);

      // 디렉토리 생성 (없을 경우)
      await fs.mkdir(path.dirname(safeFilePath), { recursive: true });

      // JSON 데이터를 .env 형식 문자열로 변환
      let envContent = "";
      for (const [key, value] of Object.entries(jsonData)) {
        envContent += `${key}=${value}\n`;
      }

      // env 파일에 쓰기 (기존 파일이 있으면 덮어쓰기)
      await fs.writeFile(safeFilePath, envContent, "utf8");

      // JSON 응답
      res.status(200).json({
        success: true,
        message: "정상적으로 저장되었습니다",
      });
    } catch (error) {
      console.error("Error processing file:", error);
      res.json({
        success: false,
        message: error.message,
      });
    }
  });
  return router;
};

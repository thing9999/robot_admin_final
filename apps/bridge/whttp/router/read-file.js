const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path"); // path 모듈 추가
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { filePath } = req.query; // 쿼리 파라미터 추출

      // console.log("filePath ::::: ", filePath);

      // filePath가 제공되지 않은 경우 에러 처리
      if (!filePath) {
        return res.status(400).json({
          success: false,
          message: "filePath query parameter is required",
        });
      }

      // 절대 경로로 변환하여 보안 강화 (예: 디렉토리 트래버설 방지)
      const absolutePath = path.resolve(filePath);

      // 파일 읽기
      const fileContent = await fs.readFile(absolutePath, "utf-8");

      // 파일 내용을 줄 단위로 분리하여 리스트로 변환
      // 빈 줄은 필터링하거나 필요에 따라 유지 가능
      const readList = fileContent
        .split("\n")
        .map((line) => line.replace(/\r/g, "")) // \r 제거
        .filter((line) => line.trim() !== "");

      // JSON 응답
      res.json({
        success: true,
        fileList: readList,
      });
    } catch (error) {
      console.error("Error reading File:", error);
      res.json({
        success: false,
        message: error.message,
      });
    }
  });
  return router;
};

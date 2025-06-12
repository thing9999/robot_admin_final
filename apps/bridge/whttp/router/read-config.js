const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path"); // path 모듈 추가
const yaml = require("js-yaml");
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { filePath, fileName } = req.query;
      // path가 제공되지 않은 경우 에러 처리
      if (!filePath || !fileName) {
        return res.status(400).json({
          success: false,
          message: "path query parameter is required",
        });
      }

      // 안전한 파일 경로 생성
      const absolutePath = path.join(filePath, fileName);

      // 파일 읽기
      const fileContent = await fs.readFile(absolutePath, "utf-8");

      // YAML을 Json 객체로 변환
      const yamlData = yaml.load(fileContent);

      // JSON 응답
      res.json({
        success: true,
        data: yamlData,
      });
    } catch (error) {
      console.error("Error reading File:", error);
      res.json({
        success: false,
        message: "파일을 찾을 수 없습니다.\n신규 생성하여 주십시요",
      });
    }
  });
  return router;
};

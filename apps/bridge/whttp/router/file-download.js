const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path"); // path 모듈 추가
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { filePath, fileName } = req.query; // 쿼리 파라미터 추출

      // filePath가 제공되지 않은 경우 에러 처리
      if (!filePath || !fileName) {
        return res.status(400).json({
          success: false,
          message: "filePath query parameter is required",
        });
      }

      // 안전한 파일 경로 생성
      const safeFilePath = path.join(filePath, fileName);

      // 파일 존재 여부 확인
      try {
        await fs.access(safeFilePath);
      } catch {
        return res.status(404).json({
          success: false,
          message: "파일을 찾을 수 없습니다",
        });
      }

      /// 파일 다운로드 응답
      res.download(safeFilePath, fileName, (err) => {
        if (err) {
          console.error("Download error:", err);
          res
            .status(500)
            .json({
              success: false,
              message: "파일 다운로드 중 오류가 발생했습니다.",
            });
        }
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

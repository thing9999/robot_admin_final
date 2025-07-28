const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    const folderPath = req.query.path; // 쿼리 파라미터로 폴더 경로 받기
    if (!folderPath) {
      return res
        .status(400)
        .json({ error: "폴더 경로가 제공되지 않았습니다." });
    }

    try {
      const resolvedPath = path.resolve(folderPath); // 절대 경로로 변환
      await fs.rm(resolvedPath, { recursive: true, force: true });
      res.status(200).json({
        success: true,
        message: `${resolvedPath} 폴더가 성공적으로 삭제되었습니다.`,
      });
    } catch (err) {
      console.error(`폴더 삭제 중 오류 발생: ${err.message}`);
      res.status(500).json({
        success: false,
        message: err.message,
        error: `폴더 삭제 중 오류 발생: ${err.message}`,
      });
    }
  });
  return router;
};

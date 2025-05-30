const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { filePath } = req.query;

      if (!filePath) {
        return res.json({
          success: false,
          message: "filePath 파라미터가 필요합니다",
        });
      }

      // 파일 존재 여부 확인
      await fs.access(filePath);

      // 파일 삭제
      await fs.unlink(filePath);

      // JSON 응답
      res.json({
        success: true,
        message: "파일이 성공적으로 삭제 되었습니다",
      });

      //   res.status(200).json({ message: "파일이 성공적으로 삭제 되었습니다." });
    } catch (error) {
      if (error.code === "ENOENT") {
        // res.status(404).json({ message: "파일을 찾을 수 없습니다." });
        res.json({
          success: false,
          message: "파일을 찾을 수 없습니다",
        });
      } else {
        // res.status(500).json({
        //   message: "파일 삭제 중 오류가 발생했습니다.",
        //   error: error.message,
        // });
        res.json({
          success: false,
          message: "파일 삭제 중 오류가 발생했습니다",
        });
      }
    }
  });
  return router;
};

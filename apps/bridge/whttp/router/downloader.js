const express = require("express");
const archiver = require("archiver");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.post("/", async (req, res) => {
    try {
      const { flag, filePaths } = req.body; // POST 요청 본문에서 flag와 filePaths 추출

      // 입력 검증
      if (!flag || !Array.isArray(filePaths) || filePaths.length === 0) {
        return res.status(400).send("flag와 filePaths 배열이 필요합니다");
      }

      // flag에 따라 zip 파일 이름 설정
      const zipName = flag === "micom" ? "micomLog.zip" : "naviLog.zip";

      // ZIP 아카이브 생성
      const archive = archiver("zip", {
        zlib: { level: 9 }, // 최대 압축
      });

      // 응답 헤더 설정
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename=${zipName}`);

      // 아카이브를 응답 스트림에 연결
      archive.pipe(res);

      // 파일 추가
      for (const filePath of filePaths) {
        try {
          if (!filePath || typeof filePath !== "string") {
            console.warn(`유효하지 않은 파일 경로: ${filePath}`);
            continue;
          }
          const stats = await fs.lstat(filePath);
          if (stats.isFile()) {
            archive.file(filePath, { name: path.basename(filePath) });
          } else {
            console.warn(`파일이 아님: ${filePath}`);
          }
        } catch (err) {
          console.error(`파일 처리 중 오류 ${filePath}:`, err);
        }
      }

      // 아카이브 완료
      await archive.finalize();

      // 에러 처리
      archive.on("error", (err) => {
        console.error("Archive error:", err);
        res.status(500).send("ZIP 파일 생성 중 오류 발생");
      });
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).send("다운로드 중 오류 발생");
    }
  });
  return router;
};

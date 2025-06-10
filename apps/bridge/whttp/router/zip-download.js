const express = require("express");
const archiver = require("archiver");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();

module.exports = () => {
  router.post("/", async (req, res) => {
    try {
      const { flag, paths } = req.body; // POST 요청 본문에서 flag와 paths 추출

      // 입력 검증
      if (!flag || !Array.isArray(paths) || paths.length === 0) {
        return res.status(400).send("flag와 paths 배열이 필요합니다");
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

      // 파일 또는 폴더 추가
      for (const itemPath of paths) {
        try {
          if (!itemPath || typeof itemPath !== "string") {
            console.warn(`유효하지 않은 경로: ${itemPath}`);
            continue;
          }
          const stats = await fs.lstat(itemPath);
          if (flag === "micom" && stats.isFile()) {
            // micom: 파일 단위로 추가
            archive.file(itemPath, { name: path.basename(itemPath) });
          } else if (flag === "navi" && stats.isDirectory()) {
            // navi: 폴더 단위로 추가 (폴더 내 모든 파일 포함)
            archive.directory(itemPath, path.basename(itemPath));
          } else {
            console.warn(`유효하지 않은 경로 또는 형식: ${itemPath}`);
          }
        } catch (err) {
          console.error(`경로 처리 중 오류 ${itemPath}:`, err);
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

const express = require("express");
const router = express.Router();
const archiver = require("archiver");
const fs = require("fs");
const path = require("path");

router.get("/", (req, res) => {
  const CONFIG_PATH = process.env.UPLOAD_CONFIG_PATH;
  const EXAMPLE_CONFIG_PATH = process.env.EXAMPLE_CONFIG_PATH;
  const { flag } = req.query; // flag 파라미터 받기 (config / example)

  // flag에 따라 폴더 경로 선택
  const folderPath = flag === "example" ? EXAMPLE_CONFIG_PATH : CONFIG_PATH;

  const zipName =
    flag === "example" ? "exampleConfigFiles.zip" : "configFiles.zip";

  try {
    // 폴더 존재 여부 확인 및 생성
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true }); // 폴더가 없으면 재귀적으로 생성
    }

    // 응답 헤더 설정
    res.set({
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${zipName}"`,
    });

    // Archiver 인스턴스 생성
    const archive = archiver("zip", {
      zlib: { level: 9 }, // 최대 압축 수준
    });

    // 에러 핸들링
    archive.on("error", (err) => {
      console.error("Archiver error:", err);
      res
        .status(500)
        .json({ success: false, message: "Failed to create ZIP file" });
    });

    // 응답 스트림에 파이프 연결
    archive.pipe(res);

    // 폴더 내 모든 파일 읽기
    const files = fs.readdirSync(folderPath);

    // 파일이 없는 경우 빈 ZIP 파일 반환
    if (files.length === 0) {
      console.log(`No files found in ${folderPath}, returning empty ZIP`);
    }

    // 각 파일을 ZIP에 추가
    files.forEach((file) => {
      const filePath = path.join(folderPath, file);
      const stats = fs.statSync(filePath);

      if (stats.isFile()) {
        archive.file(filePath, { name: file });
      }
    });

    // ZIP 생성 완료
    archive.finalize();
  } catch (error) {
    console.error("Error creating ZIP:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to create ZIP file" });
  }
});

module.exports = () => router;

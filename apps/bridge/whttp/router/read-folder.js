const express = require("express");
const fs = require("fs").promises; // fs.promises 사용
const path = require("path"); // path 모듈 추가
const router = express.Router();

module.exports = () => {
  router.get("/", async (req, res) => {
    try {
      const { folderPath, extension } = req.query; // 쿼리 파라미터 추출

      // 펌웨어 루트 폴더 존재 여부 확인 및 생성
      try {
        await fs.access(process.env.UPLOAD_FIRMWARE_PATH); // 폴더 접근 시도
      } catch {
        // 폴더가 없으면 생성
        await fs.mkdir(process.env.UPLOAD_FIRMWARE_PATH, { recursive: true });
      }

      // update_firmware.sh 파일 존재 여부 확인
      const targetFilePath = path.join(
        // process.env.UPLOAD_FIRMWARE_PATH,
        folderPath,
        "update_firmware.sh"
      );
      try {
        await fs.access(targetFilePath);
      } catch {
        // 파일이 없으면 ../maintenance에서 복사
        const sourceFilePath = path.join(
          __dirname,
          "../maintenance",
          "update_firmware.sh"
        );
        try {
          await fs.access(sourceFilePath); // 소스 파일 존재 여부 확인
          await fs.mkdir(path.dirname(targetFilePath), { recursive: true });
          await fs.copyFile(sourceFilePath, targetFilePath); // 파일 복사
          console.log(
            `update_firmware.sh 파일을 ${targetFilePath}로 복사했습니다.`
          );
        } catch (error) {
          console.log(error);
          console.warn(
            `../maintenance 폴더에 update_firmware.sh 파일이 없습니다.`
          );
        }
      }

      // 펌웨어 폴더 존재 여부 확인 및 생성
      try {
        await fs.access(folderPath); // 폴더 접근 시도
      } catch {
        // 폴더가 없으면 생성
        await fs.mkdir(folderPath, { recursive: true });
      }

      // 폴더 읽기
      const files = await fs.readdir(folderPath);
      const fileDetails = [];

      // 파일 정보 수집
      for (const file of files) {
        if (
          extension &&
          path.extname(file).toLowerCase() === "." + extension.toLowerCase()
        ) {
          const filePath = path.join(folderPath, file);
          const stats = await fs.stat(filePath);

          fileDetails.push({
            name: file,
            size: stats.size, // 바이트 단위
            created: stats.birthtime, // 생성일
            modified: stats.mtime, // 수정일
            fullPath: filePath,
          });
        }
      }

      // stats.birthtime 기준으로 내림차순 정렬
      fileDetails.sort((a, b) => new Date(b.created) - new Date(a.created));

      // JSON 응답
      res.json({
        success: true,
        fileList: fileDetails,
      });
    } catch (error) {
      console.error("Error reading Folder:", error);
      res.json({
        success: false,
        message: error.message,
      });
    }
  });
  return router;
};

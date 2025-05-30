const express = require("express");
const fs = require("fs").promises;
const fss = require("fs");
const path = require("path");
const diskusage = require("diskusage"); // 디스크 사용량 체크
const router = express.Router();

// 디스크 잔량 기준 (500MB, 바이트 단위)
const MINIMUM_DISK_SPACE = 500 * 1024 * 1024;

// 임시 업로드 폴더
const UPLOAD_DIR = path.resolve("./chunk-upload");

// 업로드 폴더 존재 체크
if (!fss.existsSync(UPLOAD_DIR)) {
  fss.mkdirSync(UPLOAD_DIR);
}

const chunkUpload = () => {
  // 디스크 잔량 체크 함수
  const checkDiskSpace = async (diskPath) => {
    try {
      const { available } = await diskusage.check(diskPath);
      return available;
    } catch (error) {
      console.error("디스크 잔량 체크 중 오류:", error);
      throw new Error("디스크 잔량을 확인할 수 없습니다.");
    }
  };

  // 청크 업로드 처리
  router.post("/", async (req, res) => {
    // console.log("POST /chunkUpload 요청:", req.query);
    // console.log("req.body type:", typeof req.body, "length:", req.body?.length);
    const {
      folderPath,
      extension,
      resumableChunkNumber,
      resumableTotalChunks,
      resumableIdentifier,
      resumableFilename,
      resumableTotalSize,
    } = req.query;

    // console.log("req.query ::::::::::::::::::::: ", req.query);

    // 필수 파라미터 검증
    if (
      !folderPath ||
      !extension ||
      !resumableChunkNumber ||
      !resumableTotalChunks ||
      !resumableIdentifier ||
      !resumableFilename
    ) {
      // console.log("여기 실행");
      return res.status(400).json({
        success: false,
        message:
          "folderPath, extension, resumableChunkNumber, resumableTotalChunks, resumableIdentifier, resumableFilename 파라미터가 필요합니다.",
      });
    }

    // req.body 검증
    if (!req.body || !(req.body instanceof Buffer)) {
      return res.status(400).json({
        success: false,
        message:
          "청크 데이터가 유효하지 않습니다. (req.body가 Buffer 형식이 아님)",
      });
    }

    // 파일 확장자 검증
    // if (!resumableFilename.endsWith(`.${extension}`)) {
    //   return res.status(400).json({
    //     success: false,
    //     message: `파일 확장자는 ${extension}이어야 합니다.`,
    //   });
    // }

    // 디스크 잔량 체크
    try {
      const availableSpace = await checkDiskSpace(UPLOAD_DIR);
      if (availableSpace < MINIMUM_DISK_SPACE) {
        return res.status(507).json({
          success: false,
          message: "서버 스토리지가 부족합니다. (500MB 미만)",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    // 청크 파일 경로
    const chunkPath = path.join(
      UPLOAD_DIR,
      `${resumableIdentifier}.part${resumableChunkNumber}`
    );

    const finalPath = path.join(folderPath, resumableFilename);

    try {
      // 임시 폴더 생성
      await fs.mkdir(UPLOAD_DIR, { recursive: true });

      // 청크 데이터를 파일에 저장
      const chunk = req.body;
      await fs.writeFile(chunkPath, chunk);

      // 모든 청크가 업로드되었는지 확인
      const chunkNumber = parseInt(resumableChunkNumber, 10);
      const totalChunks = parseInt(resumableTotalChunks, 10);

      if (chunkNumber === totalChunks) {
        // 최종 폴더 생성
        await fs.mkdir(path.dirname(finalPath), { recursive: true });

        // 모든 청크를 병합
        const writeStream = (await fs.open(finalPath, "w")).createWriteStream();
        for (let i = 1; i <= totalChunks; i++) {
          const chunkFile = path.join(
            UPLOAD_DIR,
            `${resumableIdentifier}.part${i}`
          );
          const chunkData = await fs.readFile(chunkFile);
          writeStream.write(chunkData);
          await fs.unlink(chunkFile); // 청크 파일 삭제
        }
        writeStream.end();

        return res.status(200).json({
          success: true,
          message: `${resumableFilename}.${extension} 업로드 완료`,
          filePath: finalPath,
        });
      } else {
        return res.status(200).json({
          success: true,
          message: "청크 업로드 진행 중",
        });
      }
    } catch (error) {
      console.error("청크 업로드 중 오류:", error);
      return res.status(500).json({
        success: false,
        message: "청크 업로드 중 오류가 발생했습니다.",
      });
    }
  });

  // 청크 존재 여부 확인 (Resumable.js의 GET 요청 처리)
  router.get("/", async (req, res) => {
    const { resumableChunkNumber, resumableIdentifier } = req.query;

    // console.log("req.query.get :::::::::::::: ", req.query);

    if (!resumableChunkNumber || !resumableIdentifier) {
      return res.status(400).json({
        success: false,
        message: "resumableChunkNumber와 resumableIdentifier가 필요합니다.",
      });
    }

    const chunkPath = path.join(
      UPLOAD_DIR,
      `${resumableIdentifier}.part${resumableChunkNumber}`
    );

    try {
      await fs.access(chunkPath);
      res.status(200).send(); // 청크 존재
    } catch {
      res.status(404).send(); // 청크 없음
    }
  });

  return router;
};

module.exports = chunkUpload;

const multer = require("multer");

export const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads")); // uploads/ 디렉토리
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    cb(null, `${basename}-${Date.now()}${ext}`); // 파일명: 원본명-타임스탬프.확장자
  },
});

// Multer 인스턴스 (단일 파일 업로드, 최대 10MB)
export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB 제한
  fileFilter: (req, file, cb) => {
    // 모든 파일 허용 (필요 시 확장자 제한 추가)
    cb(null, true);
  },
});

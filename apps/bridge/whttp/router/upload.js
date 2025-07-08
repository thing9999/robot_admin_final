const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;

const router = express.Router();

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      const uploadDir = process.env.UPLOAD_CONFIG_PATH;
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.access(uploadDir, fs.constants.W_OK);
      cb(null, uploadDir);
    } catch (error) {
      console.error("Error in destination:", error);
      cb(error, null);
    }
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    cb(null, true); // 모든 파일 허용
  },
});

router.post(
  "/",
  (req, res, next) => {
    upload.array("files")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        console.error("Multer error:", err);
        return res.status(400).json({
          success: false,
          message: `Multer error: ${err.message}`,
        });
      } else if (err) {
        console.error("File upload error:", err);
        return res.status(500).json({
          success: false,
          message: `File upload error: ${err.message}`,
        });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No files uploaded",
        });
      }

      const fileInfos = req.files.map((file) => ({
        filename: file.filename,
        originalname: file.originalname,
        path: file.path,
        size: file.size,
      }));

      res.status(200).json({
        success: true,
        message: "Files uploaded successfully",
        files: fileInfos,
      });
    } catch (error) {
      console.error("Error during file upload:", error);
      res.status(500).json({
        success: false,
        message: error.message || "File upload failed",
      });
    }
  }
);

module.exports = () => router;

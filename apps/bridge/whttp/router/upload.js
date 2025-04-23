const express = require("express");
const router = express.Router();

// 루트 엔드포인트
router.get("/", (req, res) => {
  res.send("upload");
});

module.exports = router;

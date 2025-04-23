const express = require("express");
const uploader = require("./router/upload");

const app = express();
const port = 3000;

// JSON 파싱 미들웨어
app.use(express.json());

// 루트 엔드포인트

app.use("/upload", uploader);

// 서버 시작
app.listen(port, () => {
  console.log(`HTTP server running on http://localhost:${port}`);
});

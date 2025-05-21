const express = require("express");
const Valkey = require("ioredis");
const cors = require("cors");
const uploader = require("./router/upload");
const setKey = require("./router/set");
const getKey = require("./router/get");
const getLogs = require("./router/getLogs");
const getNaviLogs = require("./router/getNaviLogs");
const downloader = require("./router/downloader");
const readFile = require("./router/readFile");
const dotenv = require("dotenv");

dotenv.config();

// 명령과 구독을 위해 별도의 Valkey 클라이언트 생성
const redis = new Valkey({
  host: process.env.VALKEY_HOST,
  port: process.env.VALKEY_PORT,
});

const app = express();
const port = process.env.SERVER_HTTP_PORT;

// CORS 미들웨어
app.use(cors());

// JSON 파싱 미들웨어
app.use(express.json());

app.use("/upload", uploader);
app.use("/set", setKey(redis));
app.use("/get", getKey(redis));
app.use("/getLogs", getLogs());
app.use("/getNaviLogs", getNaviLogs());
app.use("/zipDownload", downloader());
app.use("/readFile", readFile());

// 서버 시작
app.listen(port, () => {
  console.log(`HTTP 서버가 http://localhost:${port} 에서 실행 중입니다`);
});

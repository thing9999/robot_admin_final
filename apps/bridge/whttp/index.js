const express = require("express");
const Valkey = require("ioredis");
const cors = require("cors");
const uploader = require("./router/upload");
const setKey = require("./router/set");
const getKey = require("./router/get");
const getMicomLogs = require("./router/get-micom-logs");
const getNaviLogs = require("./router/get-navi-folder-logs");
const download = require("./router/download");
const readFile = require("./router/read-file");
const readFolder = require("./router/read-folder");
const deleteFile = require("./router/delete-file");
const chunkUpload = require("./router/chunk-upload");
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

// 바이너리 데이터 처리를 위한 미들웨어 추가
app.use(express.raw({ type: "*/*", limit: "50mb" }));

app.use("/upload", uploader);
app.use("/set", setKey(redis));
app.use("/get", getKey(redis));
app.use("/getMicomLogs", getMicomLogs());
app.use("/getNaviLogs", getNaviLogs());
app.use("/zipDownload", download());
app.use("/readFile", readFile());
app.use("/readFolder", readFolder());
app.use("/deleteFile", deleteFile());
app.use("/chunkUpload", chunkUpload());

// 서버 시작
app.listen(port, () => {
  console.log(`HTTP 서버가 http://localhost:${port} 에서 실행 중입니다`);
});

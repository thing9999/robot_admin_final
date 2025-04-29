const express = require("express");
const Valkey = require("ioredis");
const cors = require("cors");
const uploader = require("./router/upload");

// 명령과 구독을 위해 별도의 Valkey 클라이언트 생성
const redis = new Valkey({ host: "10.231.181.187", port: 6379 }); // SET, GET 등 명령용
const subscriber = new Valkey({ host: "10.231.181.187", port: 6379 }); // pub/sub용

const app = express();
const port = 3000;

// CORS 미들웨어
app.use(cors());

// JSON 파싱 미들웨어
app.use(express.json());

app.use("/upload", uploader);

// 데이터 저장 API
app.post("/set", async (req, res) => {
  console.log("set 실행");
  const { key, value } = req.body;
  if (!key || !value) {
    return res.status(400).json({ error: "Key와 value가 필요합니다" });
  }
  try {
    await redis.set(key, value);
    await redis.publish("updates", `새 키 설정: ${key}=${value}`);
    console.log("set ::: ", `새 키 설정: ${key}=${value}`);
    res.json({ message: `${key}를 ${value}로 설정했습니다` });
  } catch (error) {
    console.log("에러 ::: ", error);
    res.status(500).json({ error: error.message });
  }
});

// 데이터 조회 API
app.get("/get/:key", async (req, res) => {
  const { key } = req.params;
  try {
    const value = await redis.get(key);
    res.json({ key, value });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Redis 채널 구독 (subscriber 클라이언트 사용)
subscriber.subscribe("updates", (err, count) => {
  if (err) {
    console.error("구독 실패: ", err.message);
  } else {
    console.log(`${count}개의 채널에 구독했습니다`);
  }
});

// 수신된 메시지 처리
subscriber.on("message", (channel, message) => {
  console.log(`${channel}에서 메시지 수신: ${message}`);
});

// 서버 시작
app.listen(port, () => {
  console.log(`HTTP 서버가 http://localhost:${port}에서 실행 중입니다`);
});

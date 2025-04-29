const express = require("express");
const Valkey = require("ioredis");
const cors = require("cors");
const uploader = require("./router/upload");

const redis = new Valkey({ host: "10.231.181.187", port: 6379 });

const app = express();
const port = 3000;

// CORS 미들웨어 추가
app.use(cors()); // 모든 출처 허용

// JSON 파싱 미들웨어
app.use(express.json());

app.use("/upload", uploader);

// 데이터 저장 API
app.post("/set", async (req, res) => {
  const { key, value } = req.body;
  if (!key || !value) {
    return res.status(400).json({ error: "Key and value are required" });
  }
  try {
    await redis.set(key, value);
    // await redis.publish("updates", `New key set: ${key}=${value}`);
    console.log("set ::: ", `New key set: ${key}=${value}`);
    res.json({ message: `Set ${key} to ${value}` });
  } catch (error) {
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

// Redis 메시지 수신
redis.subscribe("updates", (err, count) => {
  if (err) {
    console.error("Failed to subscribe: ", err.message);
  } else {
    console.log(`Subscribed to ${count} channel(s)`);
  }
});

redis.on("message", (channel, message) => {
  console.log(`Received message on ${channel}: ${message}`);
});

// 서버 시작
app.listen(port, () => {
  console.log(`HTTP server running on http://localhost:${port}`);
});

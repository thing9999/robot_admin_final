const WebSocket = require("ws");
const Valkey = require("ioredis");
const dotenv = require("dotenv");
const { handleFirmwareUpdate } = require("./utils/firmware");

dotenv.config();

// WebSocket 서버 설정
const wss = new WebSocket.Server({ port: process.env.SOCKET_PORT }, () => {
  console.log(`WebSocket 서버가 포트 ${process.env.SOCKET_PORT}에서 실행 중`);
});
const clients = []; // 연결된 클라이언트 저장

// Valkey 클라이언트 설정
const subscriber = new Valkey({
  host: process.env.VALKEY_HOST,
  port: process.env.VALKEY_PORT,
});

// 환경 변수에서 sudo 비밀번호 가져오기
const SUDO_PASSWORD = process.env.DROBOT_SUDO_PASSWD;

// WebSocket 연결 처리
wss.on("connection", (ws) => {
  clients.push(ws);
  console.log("클라이언트 연결됨:", clients.length);

  ws.on("message", async (message) => {
    console.log("클라이언트 메시지:", message.toString());
    try {
      const data = JSON.parse(message);
      console.log("data :::: ", data);
      if (data.action === "startFirmwareUpdate" && data.fullPath) {
        await handleFirmwareUpdate(
          ws,
          data.fullPath,
          data.sh,
          data.alias,
          SUDO_PASSWORD
        );
      } else {
        ws.send(
          JSON.stringify({
            type: "error",
            data: "Missing fullPath or invalid action",
          })
        );
      }
    } catch (error) {
      console.error("메시지 파싱 오류:", error);
      ws.send(
        JSON.stringify({ type: "error", data: "Invalid message format" })
      );
    }
  });

  ws.on("close", () => {
    const index = clients.indexOf(ws);
    if (index !== -1) clients.splice(index, 1);
    console.log("클라이언트 연결 해제:", clients.length);
  });

  ws.on("error", (error) => {
    console.error("WebSocket 오류:", error);
  });
});

// Valkey 메시지 수신 시 클라이언트에 브로드캐스트
subscriber.on("message", (channel, message) => {
  console.log(JSON.parse(message));
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
});

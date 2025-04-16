const WebSocket = require("ws");
const Valkey = require("ioredis");

// WebSocket 서버 설정
const wss = new WebSocket.Server({ port: 3001 });
const clients = []; // 연결된 클라이언트 저장

// Valkey 클라이언트 설정
const subscriber = new Valkey({ host: "10.231.181.187", port: 6379 });

// WebSocket 연결 처리
wss.on("connection", (ws) => {
  clients.push(ws);
  console.log("클라이언트 연결됨:", clients.length);
  // ws.send("서버에 연결되었습니다");

  ws.on("message", (message) => {
    console.log(`클라이언트 메시지: ${message}`);
    // ws.send(`에코: ${message}`);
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

// // Valkey 'scan' 채널 구독
// subscriber.subscribe("scan", (err) => {
//   if (err) {
//     console.error("구독 오류:", err);
//   } else {
//     console.log("Valkey: scan 채널 구독 시작");
//   }
// });

// subscriber.subscribe("robot_pose", (err) => {
//   if (err) {
//     console.error("구독 오류:", err);
//   } else {
//     console.log("Valkey: scan 채널 구독 시작");
//   }
// });

// subscriber.subscribe("robot_velocity", (err) => {
//   if (err) {
//     console.error("구독 오류:", err);
//   } else {
//     console.log("Valkey: scan 채널 구독 시작");
//   }
// });

// subscriber.subscribe("robot_pose", (err) => {
//   if (err) {
//     console.error("구독 오류:", err);
//   } else {
//     console.log("Valkey: scan 채널 구독 시작");
//   }
// });

subscriber.subscribe("submap", (err) => {
  if (err) {
    console.error("구독 오류:", err);
  } else {
    console.log("Valkey: scan 채널 구독 시작");
  }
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

// console.log("WebSocket 서버 실행 중: ws://localhost:3000");

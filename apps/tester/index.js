const WebSocket = require("ws");

// WebSocket 연결 테스트 함수
function testConnection(url) {
  const ws = new WebSocket(url);

  ws.on("open", () => {
    // console.log(`연결 성공: ${url}`);
    // ws.send("테스트 메시지"); // 연결 후 메시지 전송
  });

  ws.on("message", (data) => {
    console.log(`수신된 메시지: ${data}`);
  });

  ws.on("close", (code, reason) => {
    console.log(`연결 해제됨 - 코드: ${code}, 이유: ${reason}`);
  });

  ws.on("error", (error) => {
    console.error(`연결 오류: ${error.message}`);
  });
}

// 테스트 실행
const testUrl = "ws://localhost:3000/ws"; // 테스트할 WebSocket 서버 URL
console.log(`연결 시도: ${testUrl}`);
testConnection(testUrl);

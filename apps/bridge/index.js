const { fork } = require("child_process");

console.log("Starting server...");

// HTTP 서버 프로세스 포크
const httpServer = fork("./whttp/index.js");

// 소켓 서버 프로세스 포크
const socketServer = fork("./wsocket/index.js");

// 프로세스 종료 시 처리
httpServer.on("exit", (code) => {
  console.log(`HTTP server exited with code ${code}`);
});

socketServer.on("exit", (code) => {
  console.log(`Socket server exited with code ${code}`);
});

// 프로세스 에러 처리
httpServer.on("error", (err) => {
  console.error("HTTP server error:", err.message);
});

socketServer.on("error", (err) => {
  console.error("Socket server error:", err.message);
});

// SIGINT (Ctrl+C) 처리
process.on("SIGINT", () => {
  console.log("Shutting down servers...");
  httpServer.kill();
  socketServer.kill();
  process.exit(0);
});

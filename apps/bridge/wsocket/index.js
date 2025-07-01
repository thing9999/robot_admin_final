const WebSocket = require("ws");
const Valkey = require("ioredis");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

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

// WebSocket 연결 처리
wss.on("connection", (ws) => {
  clients.push(ws);
  console.log("클라이언트 연결됨:", clients.length);
  // ws.send("서버에 연결되었습니다");

  ws.on("message", async (message) => {
    console.log("클라이언트 메시지:", message.toString());
    try {
      const data = JSON.parse(message);
      console.log("data ::: ", data);
      if (data.action === "startFirmwareUpdate" && data.fullPath) {
        let firmwarePath = data.fullPath;
        const alias = data.alias || ""; // alias가 없으면 빈 문자열
        console.log(`Executing firmware update: ${firmwarePath}`);

        // 경로와 파일명 분리
        firmwarePath = firmwarePath.replace(/\\/g, "/");
        const parsedPath = path.parse(firmwarePath);
        const pathDir = parsedPath.dir;
        const fileName = parsedPath.base;

        console.log("Path:", pathDir);
        console.log("FileName:", fileName);

        // update_firmware.sh 파일 경로
        const scriptPath = path.join(pathDir, "update_firmware.sh");

        // 파일 존재 여부 확인
        if (!fs.existsSync(scriptPath)) {
          ws.send(
            JSON.stringify({
              type: "error",
              data: `Script not found: ${scriptPath}`,
            })
          );
          return;
        }

        const runCommand = (command, args, cwd) => {
          return new Promise((resolve, reject) => {
            const process = spawn(command, args, { cwd, shell: true });

            // 실시간 stdout 스트리밍
            process.stdout.on("data", (data) => {
              ws.send(
                JSON.stringify({ type: "output", data: data.toString() })
              );
            });

            // 실시간 stderr 스트리밍
            process.stderr.on("data", (data) => {
              ws.send(JSON.stringify({ type: "error", data: data.toString() }));
            });

            // 프로세스 종료 시
            process.on("close", (code) => {
              if (code === 0) {
                ws.send(
                  JSON.stringify({
                    type: "output",
                    data: `Command "${command} ${args.join(
                      " "
                    )}" completed with code ${code}`,
                  })
                );
                resolve();
              } else {
                ws.send(
                  JSON.stringify({
                    type: "error",
                    data: `Command "${command} ${args.join(
                      " "
                    )}" failed with code ${code}`,
                  })
                );
                reject(new Error(`Command failed with code ${code}`));
              }
            });

            // 프로세스 에러 처리
            process.on("error", (error) => {
              ws.send(JSON.stringify({ type: "error", data: error.message }));
              reject(error);
            });
          });
        };

        try {
          // 1. chmod 777 update_firmware.sh
          // ws.send(
          //   JSON.stringify({
          //     type: "output",
          //     data: `Executing: chmod 777 update_firmware.sh`,
          //   })
          // );
          // await runCommand(
          //   "sudo chmod",
          //   ["777", "update_firmware.sh"],
          //   pathDir
          // );

          // 2. ./update_firmware.sh service off
          ws.send(
            JSON.stringify({
              type: "output",
              data: `Executing: ./update_firmware.sh service off`,
            })
          );
          await runCommand("./update_firmware.sh", ["service", "off"], pathDir);

          // 3. ./update_firmware.sh [alias] fileName
          const updateArgs = alias ? [alias, fileName] : [fileName];
          console.log(
            "실행 :::: ",
            `Executing: ./update_firmware.sh ${updateArgs.join(" ")}`
          );
          ws.send(
            JSON.stringify({
              type: "output",
              data: `Executing: ./update_firmware.sh ${updateArgs.join(" ")}`,
            })
          );
          await runCommand("./update_firmware.sh", updateArgs, pathDir);

          // 모든 명령어 실행 완료
          ws.send(
            JSON.stringify({
              type: "output",
              data: "Firmware update process completed successfully",
            })
          );
        } catch (error) {
          console.log("error :::: ", error);
          ws.send(
            JSON.stringify({
              type: "error",
              data: `Firmware update failed: ${error.message}`,
            })
          );
        }

        // 테스트 메시지 전송
        ws.send(JSON.stringify({ type: "output", data: "실행 되었습니다" }));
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

// subscriber.subscribe("estop_switch_status", (err) => {
//   if (err) {
//     console.error("구독 오류:", err);
//   } else {
//     console.log("Valkey: estop_switch_status 채널 구독 시작");
//   }
// });

// Valkey 메시지 수신 시 클라이언트에 브로드캐스트
subscriber.on("message", (channel, message) => {
  console.log(JSON.parse(message));
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
});

// console.log(
//   `WebSocket 서버가 ws://localhost:${process.env.SOCKET_PORT} 에서 실행 중입니다`
// );

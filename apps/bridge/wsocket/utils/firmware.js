const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

// 명령어 실행 함수
const runCommand = (
  ws,
  command,
  args,
  cwd,
  requiresSudo = false,
  sudoPassword
) => {
  return new Promise((resolve, reject) => {
    const cmd = requiresSudo ? "sudo" : command;
    const cmdArgs = requiresSudo ? ["-S", command, ...args] : args;
    const process = spawn(cmd, cmdArgs, {
      cwd,
      shell: true,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let output = "";

    if (requiresSudo && sudoPassword) {
      // 비밀번호 입력 수정
      process.stdin.write(`${sudoPassword}\n`, (err) => {
        if (err) {
          ws.send(
            JSON.stringify({
              type: "error",
              data: `Failed to write sudo password: ${err.message}`,
            })
          );
          reject(err);
        }
      });
      process.stdin.end();
    }

    process.stdout.on("data", (data) => {
      const dataStr = data.toString();
      output += dataStr;
      ws.send(JSON.stringify({ type: "output", data: dataStr }));
    });

    process.stderr.on("data", (data) => {
      const dataStr = data.toString();
      output += dataStr;
      ws.send(JSON.stringify({ type: "error", data: dataStr }));
    });

    process.on("close", (code) => {
      if (code === 0) {
        ws.send(
          JSON.stringify({
            type: "output",
            data: `Command "${cmd} ${cmdArgs.join(
              " "
            )}" completed with code ${code}`,
          })
        );
        resolve(output);
      } else {
        ws.send(
          JSON.stringify({
            type: "error",
            data: `Command "${cmd} ${cmdArgs.join(
              " "
            )}" failed with code ${code}`,
          })
        );
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    process.on("error", (error) => {
      ws.send(JSON.stringify({ type: "error", data: error.message }));
      reject(error);
    });
  });
};

// 펌웨어 업데이트 처리 함수
const handleFirmwareUpdate = async (ws, fullPath, alias = "", sudoPassword) => {
  try {
    let firmwarePath = fullPath.replace(/\\/g, "/");
    const parsedPath = path.parse(firmwarePath);
    const pathDir = parsedPath.dir;
    const fileName = parsedPath.base;

    const scriptPath = path.join(pathDir, "update_firmware.sh");

    if (!fs.existsSync(scriptPath)) {
      ws.send(
        JSON.stringify({
          type: "error",
          data: `Script not found: ${scriptPath}`,
        })
      );
      return;
    }

    // 1. chmod 777 update_firmware.sh
    ws.send(
      JSON.stringify({
        type: "output",
        data: `Executing: sudo chmod 777 update_firmware.sh`,
      })
    );
    await runCommand(
      ws,
      "chmod",
      ["777", "update_firmware.sh"],
      pathDir,
      true,
      sudoPassword
    );

    // 2. ./update_firmware.sh service off
    ws.send(
      JSON.stringify({
        type: "output",
        data: `Executing: sudo ./update_firmware.sh service_off`,
      })
    );
    const serviceOffOutput = await runCommand(
      ws,
      "./update_firmware.sh",
      ["service_off"],
      pathDir,
      false,
      sudoPassword
    );

    // "done..." 확인
    // if (!serviceOffOutput.includes("done...")) {
    //   ws.send(
    //     JSON.stringify({
    //       type: "error",
    //       data: `Service off command did not return "done..."`,
    //     })
    //   );
    //   return;
    // }

    // 결과값이 "done..." 을 포함하고 있으면
    if (serviceOffOutput.includes("done...")) {
      console.log("serviceOffOutput :::: ", serviceOffOutput);
      // 3초 대기
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    // 3. ./update_firmware.sh [alias] fileName
    const updateArgs = alias ? [alias, fileName] : [fileName];
    ws.send(
      JSON.stringify({
        type: "output",
        data: `Executing: sudo ./update_firmware.sh ${updateArgs.join(" ")}`,
      })
    );
    const serviceExecuteOutput = await runCommand(
      ws,
      "./update_firmware.sh",
      updateArgs,
      pathDir,
      false,
      sudoPassword
    );

    if (serviceExecuteOutput.includes("set_bootmode to normal")) {
      console.log("serviceExecuteOutput :::: ", serviceExecuteOutput);
      // 3초 대기
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    // 4. ./update_firmware.sh service on
    ws.send(
      JSON.stringify({
        type: "output",
        data: `Executing: sudo ./update_firmware.sh service_on`,
      })
    );
    const serviceOnOutput = await runCommand(
      ws,
      "./update_firmware.sh",
      ["service_on"],
      pathDir,
      false,
      sudoPassword
    );

    if (serviceOnOutput.includes("done...")) {
      // 3초 대기
      console.log("serviceOnOutput :::: ", serviceOnOutput);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    ws.send(
      JSON.stringify({
        type: "output",
        data: "Firmware update process completed successfully",
      })
    );
  } catch (error) {
    // console.log("error :::: ", error);
    ws.send(
      JSON.stringify({
        type: "error",
        data: `Firmware update failed: ${error.message}`,
      })
    );
  }
};

module.exports = { handleFirmwareUpdate };

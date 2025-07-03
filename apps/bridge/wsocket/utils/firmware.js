// utils/firmware.js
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

    if (requiresSudo && sudoPassword) {
      process.stdin.write(`${sudoPassword}\n`);
      process.stdin.end();
    }

    process.stdout.on("data", (data) => {
      ws.send(JSON.stringify({ type: "output", data: data.toString() }));
    });

    process.stderr.on("data", (data) => {
      ws.send(JSON.stringify({ type: "error", data: data.toString() }));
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
        resolve();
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

    console.log("Path:", pathDir);
    console.log("FileName:", fileName);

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
        data: `Executing: sudo ./update_firmware.sh service off`,
      })
    );
    await runCommand(
      ws,
      "./update_firmware.sh",
      ["service", "off"],
      pathDir,
      true,
      sudoPassword
    );

    // 3. ./update_firmware.sh [alias] fileName
    const updateArgs = alias ? [alias, fileName] : [fileName];
    console.log(
      "실행 :::: ",
      `Executing: sudo ./update_firmware.sh ${updateArgs.join(" ")}`
    );
    ws.send(
      JSON.stringify({
        type: "output",
        data: `Executing: sudo ./update_firmware.sh ${updateArgs.join(" ")}`,
      })
    );
    await runCommand(
      ws,
      "./update_firmware.sh",
      updateArgs,
      pathDir,
      true,
      sudoPassword
    );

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
};

module.exports = { handleFirmwareUpdate };

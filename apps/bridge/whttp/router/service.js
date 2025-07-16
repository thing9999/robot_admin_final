const express = require("express");
const { exec } = require("child_process");
const util = require("util");
const router = express.Router();

module.exports = () => {
  // exec를 Promise로 래핑
  const execPromise = util.promisify(exec);

  // setTimeout을 Promise로 래핑하여 async/await 사용 가능하게 만듦
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  router.get("/", async (req, res) => {
    const { serviceName } = req.query;

    try {
      // valkey일 경우 (Webapp 재시작)
      if (serviceName === "valkey") {
        // 먼저 valkey 컨테이너 재시작
        // const { stdout: dockerOutput } = await execPromise(
        //   `docker restart ${serviceName}`
        // );
        const { stdout: dockerOutput } = await execPromise(
          `docker restart micom_container`
        );
        // 셸 출력에 serviceName이 포함되어 있는지 확인
        if (!dockerOutput.includes("micom_container")) {
          // if (!dockerOutput.includes(serviceName)) {
          return res.status(500).json({
            success: false,
            message: "해당 서비스에 문제가 발생하였습니다.",
          });
        } else {
          // 성공 응답
          res.json({
            success: true,
            message: "정상적으로 실행되었습니다",
          });
        }

        // 5초 대기 후 pm2 restart all 실행
        await delay(5000); // 5초 지연
        // pm2 restart all 실행
        await execPromise("pm2 restart all");
      } else {
        // 그 외 서비스는 도커 컨테이너만 재시작
        const { stdout: dockerOutput } = await execPromise(
          `docker restart ${serviceName}`
        );
        // 셸 출력에 serviceName이 포함되어 있는지 확인
        if (!dockerOutput.includes(serviceName)) {
          return res.status(500).json({
            success: false,
            message: "해당 서비스에 문제가 발생하였습니다.",
          });
        }
      }

      // 성공 응답
      res.json({
        success: true,
        message: "정상적으로 실행되었습니다",
      });
    } catch (error) {
      console.error(`Error restarting ${serviceName}:`, error);
      res.status(500).json({
        success: false,
        message: `서비스 재시작 중 오류가 발생했습니다: ${error.message}`,
      });
    }
  });
  return router;
};

const express = require("express");
const router = express.Router();

module.exports = (redis) => {
  router.post("/", async (req, res) => {
    const { key, value } = req.body;
    if (!key || !value) {
      return res.status(400).json({ error: "Key와 value가 필요합니다" });
    }
    try {
      await redis.set(key, value);
      res.json({
        success: true,
        message: `${key}를 ${value}로 설정했습니다`,
      });
      // console.log("set ::: ", `새 키 설정: ${key}=${value}`);
      // res.json({ message: `${key}를 ${value}로 설정했습니다` });
    } catch (error) {
      // console.log("에러 ::: ", error);
      // res.status(500).json({ error: error.message });
      res.json({
        success: false,
        message: error.message,
      });
    }
  });

  return router;
};

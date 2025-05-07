const express = require("express");
const router = express.Router();

module.exports = (redis) => {
  router.get("/:key", async (req, res) => {
    console.log("get :::: 실행");
    const { key } = req.params;
    try {
      const value = await redis.get(key);
      console.log("value ::::: ", value);

      res.json({ key, value });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
};

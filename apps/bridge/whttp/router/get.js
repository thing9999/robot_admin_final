const express = require("express");
const router = express.Router();

module.exports = (redis) => {
  router.get("/:key", async (req, res) => {
    const { key } = req.params;
    try {
      const value = await redis.get(key);
      res.json({
        success: true,
        data: { key, value },
      });
      // res.json({ key, value });
    } catch (error) {
      res.json({
        success: false,
        message: error.message,
      });
      // res.status(500).json({ error: error.message });
    }
  });

  return router;
};

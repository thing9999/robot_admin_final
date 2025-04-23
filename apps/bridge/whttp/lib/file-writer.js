const path = require("path");
const fs = require("fs");

export const fileWriter = () => {
  const writeFileDir = path.join(__dirname, "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
  }
};

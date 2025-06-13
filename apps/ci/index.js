const fs = require("fs");
const http = require("http");

const filePath = "경로/파일.txt"; // 다운로드할 파일 경로

http
  .createServer((request, response) => {
    fs.stat(filePath, (err, stats) => {
      if (err) {
        response.writeHead(404);
        response.end("File not found");
        return;
      }

      const totalSize = stats.size;
      const rangeHeader = request.headers.range;

      if (rangeHeader) {
        // 구간 다운로드
        const range = rangeHeader.replace("bytes=", "").split("-");
        const start = parseInt(range[0], 10);
        const end = range[1] ? parseInt(range[1], 10) : totalSize - 1;

        const contentLength = end - start + 1;

        response.writeHead(206, {
          "Accept-Ranges": "bytes",
          "Content-Type": "application/octet-stream",
          "Content-Length": contentLength,
          "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        });

        const readStream = fs.createReadStream(filePath, { start, end });
        readStream.pipe(response);
      } else {
        // 전체 파일 다운로드
        response.writeHead(200, {
          "Content-Type": "application/octet-stream",
          "Content-Length": totalSize,
        });

        const readStream = fs.createReadStream(filePath);
        readStream.pipe(response);
      }
    });
  })
  .listen(3000);

console.log("서버가 3000번 포트에서 실행 중");

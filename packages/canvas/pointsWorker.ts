// 점들을 청크로 나누어 생성하고 전송
const CHUNK_SIZE = 5000;

self.onmessage = (e: MessageEvent) => {
  try {
    const { count, range } = e.data;
    let processed = 0;

    while (processed < count) {
      const points = new Float32Array(CHUNK_SIZE * 2); // x, y 좌표를 위한 타입 배열

      for (let i = 0; i < CHUNK_SIZE * 2; i += 2) {
        points[i] = (Math.random() - 0.5) * range; // x
        points[i + 1] = (Math.random() - 0.5) * range; // y
      }

      self.postMessage(points.buffer, [points.buffer]); // 버퍼를 전송하여 복사 방지
      processed += CHUNK_SIZE;
    }
  } catch (error) {
    console.error("Worker error:", error);
  }
};

export {};

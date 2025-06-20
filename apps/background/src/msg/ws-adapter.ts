import { WsAdapter } from "@nestjs/platform-ws";
import { INestApplication } from "@nestjs/common";
import * as WebSocket from "ws";

export class CustomWsAdapter extends WsAdapter {
  constructor(app: INestApplication) {
    super(app);
  }

  create(port: number, options?: any) {
    const wsPort = port || 8001; // 기본 포트 8001
    console.log(`Creating WebSocket server on port ${wsPort}`);

    return new WebSocket.Server({
      port: wsPort,
      perMessageDeflate: {
        zlibDeflateOptions: {
          chunkSize: 1024,
          memLevel: 7,
          level: 3,
        },
        zlibInflateOptions: {
          chunkSize: 1024,
        },
        threshold: 1024,
      },
      ...options,
    });
  }
}

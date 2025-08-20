import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, WebSocket } from "ws";
import { ValkeyService } from "src/valkey/valkey.service";
import { notification } from "antd";

@WebSocketGateway({
  port: 8001,
})
export class MsgGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private clients: Set<WebSocket> = new Set();

  constructor(private readonly valkeyService: ValkeyService) {
    const subscribeList = [
      "scan",
      "submap",
      "robot_pose",
      "system_status",
      "sensor_status",
      "engine_status",
      "robot_status",
      "robot_velocity",
      "initialpose",
      "map",
      "response_route_map",
      "notification",
    ];

    // 채널 구독 및 메시지 핸들러 등록
    subscribeList.forEach((channelName) => {
      this.valkeyService.sub(channelName);

      this.valkeyService.addMessageHandler(
        channelName,
        (channel: string, message: string) => {
          let parsedMessage: any;
          let serializedMessage: string | null = null;

          // 모든 클라이언트에 브로드캐스트
          this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              // 한 번만 직렬화
              if (!serializedMessage) {
                serializedMessage = JSON.stringify({
                  channel,
                  message: parsedMessage,
                });
              }

              client.send(message, { binary: false });
            }
          });
        }
      );
    });
  }

  handleConnection(client: WebSocket, ...args: any[]) {
    // 새 클라이언트 추가
    this.clients.add(client);
    console.log(`클라이언트 연결됨. 총 클라이언트 수: ${this.clients.size}`);

    console.log(
      "=========================================================================="
    );

    // 연결 종료 처리
    client.on("close", () => {
      this.handleDisconnect(client);
    });

    // 에러 처리
    client.on("error", (error) => {
      console.error(`클라이언트 에러: ${error.message}`);
      this.handleDisconnect(client);
    });
  }

  handleDisconnect(client: WebSocket) {
    // 클라이언트 제거
    this.clients.delete(client);
    console.log(`클라이언트 연결 종료. 총 클라이언트 수: ${this.clients.size}`);
  }
}

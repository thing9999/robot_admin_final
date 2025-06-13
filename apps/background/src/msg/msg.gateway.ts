import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
} from "@nestjs/websockets";
import { Server } from "ws";
import { from, map, Observable, Subscription } from "rxjs";

import Valkey from "iovalkey";
import { Inject } from "@nestjs/common";

@WebSocketGateway(8001)
export class MsgGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    @Inject("pub") private readonly pub: Valkey,
    @Inject("sub") private readonly sub: Valkey
  ) {}

  @SubscribeMessage("events")
  async onEvent(client: any, data: any) {
    this.sub.subscribe("cbor", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.sub.subscribe("scan", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.sub.subscribe("submap", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.sub.subscribe("robot_pose", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.sub.on("message", (channel, message) => {
      if (channel === "scan") {
        console.log(channel);
      }
      client.send(message);
    });
  }

  @SubscribeMessage("re")
  async onSave(client: any, data: any) {
    this.pub.publish("ttest", JSON.stringify(data));
  }
}

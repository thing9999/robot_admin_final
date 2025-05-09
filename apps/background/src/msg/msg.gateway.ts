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

  constructor(@Inject("VALKEY") private readonly valkey: Valkey) {}

  @SubscribeMessage("events")
  async onEvent(client: any, data: any) {
    this.valkey.subscribe("map", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.valkey.subscribe("scan", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.valkey.subscribe("submap", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.valkey.subscribe("robot_pose", (err, count) => {
      if (err) {
        console.error("구독 실패:", err);
        return;
      }
      console.log(`채널 구독 성공: ${count} 채널`);
    });

    this.valkey.on("message", (channel, message) => {
      if (channel === "robot_pose") {
        // console.log(message);
        client.send(JSON.stringify({ robot: JSON.parse(message) }));
      } else if (channel === "submap") {
        // console.log(message);
        client.send(JSON.stringify({ submap: JSON.parse(message) }));
      } else if (channel === "scan") {
        // console.log(message);
        client.send(message);
      } else if (channel === "map") {
        // client.send(message);
      }
      return { message: JSON.stringify(message), type: "test" };
    });
    // valkey.subscribe("scan", (err, count) => {
    //   if (err) {
    //     console.error("구독 실패:", err);
    //     return;
    //   }
    //   console.log(`채널 구독 성공: ${count} 채널`);
    // });

    // return { event: 'events', data: 'test' };
  }
}

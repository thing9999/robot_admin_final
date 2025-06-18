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
    ];

    subscribeList.forEach((channelName) => {
      this.sub.subscribe(channelName, (err, count) => {
        console.log(count);
        console.log(channelName);
      });
    });

    this.sub.on("message", (channel, message) => {
      client.send(message);
    });
  }

  @SubscribeMessage("re")
  async onSave(client: any, data: any) {
    this.pub.publish("ttest", JSON.stringify(data));
  }
}

import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
} from "@nestjs/websockets";
import { Server } from "ws";
import Valkey from "iovalkey";
import { Inject } from "@nestjs/common";
import { ValkeyService } from "src/valkey/valkey.service";

@WebSocketGateway({
  port: 8001,
})
export class MsgGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    // @Inject("pub") private readonly pub: Valkey,
    private readonly valkeyService: ValkeyService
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
      this.valkeyService.sub(channelName, (err, count) => {
        console.log(count);
        console.log(channelName);
      });
    });

    this.valkeyService.sub("message", (channel, message) => {
      client.send(message);
    });
  }

  // @SubscribeMessage("re")
  // async onSave(client: any, data: any) {
  //   this.valkeyService.pub("ttest", JSON.stringify(data));
  // }
}

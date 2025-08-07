import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import Valkey from "iovalkey";
import { ValkeyService } from "src/valkey/valkey.service";

@Controller("submap")
export class SubmapController {
  constructor(private readonly valkeyService: ValkeyService) {}

  @Get("all")
  async getAllSubMap() {
    try {
      this.valkeyService.pub(
        "request_current_map",
        JSON.stringify({
          data: "",
          type: "request_current_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Post("save")
  async setSave(@Body() lmap: string) {
    const parseMap = lmap;
    console.log("save");
    console.log(parseMap);
    try {
      this.valkeyService.pub(
        "route_map_event",
        JSON.stringify({
          data: {
            parseMap,
          },
          type: "route_map_event",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("init")
  async setInit() {
    console.log("init");
    try {
      this.valkeyService.pub(
        "request_route_map",
        JSON.stringify({
          data: "",
          type: "request_route_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }
}

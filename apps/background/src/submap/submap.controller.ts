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

    try {
      this.valkeyService;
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

  @Get("open")
  async open() {
    console.log("open");

    try {
      this.valkeyService.pub(
        "open_route_map",
        JSON.stringify({
          data: "",
          type: "open_route_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("mtsave")
  async mtsave() {
    console.log("mtsave");
    try {
      this.valkeyService.pub(
        "save_route_map",
        JSON.stringify({
          data: "",
          type: "save_route_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("new")
  async mtnew() {
    console.log("new");
    try {
      this.valkeyService.pub(
        "new_route_map",
        JSON.stringify({
          data: "",
          type: "new_route_map",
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

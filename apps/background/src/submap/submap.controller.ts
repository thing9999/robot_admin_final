import { Controller, Get, Inject, Param, Query } from "@nestjs/common";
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
}

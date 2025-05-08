import { Controller, Get, Inject, Param, Query } from "@nestjs/common";
import Valkey from "iovalkey";

@Controller("submap")
export class SubmapController {
  constructor(@Inject("VALKEY") private readonly valkey: Valkey) {}

  @Get("/")
  async getSubmap(@Query("page") page: any) {
    // console.log(await this.valkey.get("robot_status"));
    return await this.valkey.get(`submap_${page}`);
  }
}

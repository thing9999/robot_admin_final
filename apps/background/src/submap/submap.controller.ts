import { Controller, Get, Inject } from "@nestjs/common";
import Valkey from "iovalkey";

@Controller("submap")
export class SubmapController {
  constructor(@Inject("VALKEY") private readonly valkey: Valkey) {}

  @Get("/")
  async getSubmap() {
    console.log(await this.valkey.get("submap_1"));
    return this.valkey.get("submap_1");
  }
}

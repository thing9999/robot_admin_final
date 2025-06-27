import { Controller, Get, Inject, Query } from "@nestjs/common";
import { FileService } from "./file.service";

import { ValkeyService } from "src/valkey/valkey.service";

@Controller("")
export class FileController {
  constructor(
    private fileService: FileService,
    private readonly valkeyService: ValkeyService
  ) {}

  @Get("list")
  async onGetFiles() {
    try {
      const files: string[] = await this.fileService.getFileNames(
        "/home/drobot/localData/map/",
        ".dat"
      );

      return JSON.stringify({ files: files });
    } catch (error) {
      return JSON.stringify({ error: error.message });
    }
  }

  @Get("pick")
  async onPickFiles(@Query("fname") fname: string) {
    try {
      if (fname)
        this.valkeyService.pub(
          "set_map",
          JSON.stringify({
            data: `${fname}`,
            type: "request_current_map",
          })
        );

      return JSON.stringify({ status: "ok" });
    } catch (error) {
      return JSON.stringify({ error: error.message });
    }
  }
}

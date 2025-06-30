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
    // const fileDir = "/Users/kevin/lg/robot_admin/apps/background";
    const fileDir = "/home/drobot/workspace/localData/map";
    try {
      const files: string[] = await this.fileService.getFileNames(
        fileDir,

        ".dat"
      );

      return JSON.stringify({
        files: files.map((f) => f.replace(fileDir + "/", "")),
      });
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

  @Get("o")
  async poseInit(@Query("o") o: string) {
    const oo = JSON.parse(o);
    this.valkeyService.pub(
      "initialpose",
      JSON.stringify({
        data: {
          x: oo.x,
          y: oo.y,
          yaw: Number(oo.yaw),
        },
        type: "initialpose",
      })
    );
    return "ok";
  }
}

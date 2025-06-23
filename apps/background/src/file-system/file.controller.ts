import { Controller, Get, Inject, Query } from "@nestjs/common";
import { FileService } from "./file.service";
import Valkey from "iovalkey";

@Controller("")
export class FileController {
  constructor(
    private fileService: FileService
    // @Inject("pub") private readonly pub: Valkey,
    // @Inject("sub") private readonly sub: Valkey
  ) {}

  @Get("list")
  async onGetFiles() {
    try {
      const files: string[] = await this.fileService.getFileNames(
        "/home/drobot/localData/map",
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
      console.log(fname);
      // if (fname) this.pub.publish("set_map", fname);
      return JSON.stringify({ status: "ok" });
    } catch (error) {
      return JSON.stringify({ error: error.message });
    }
  }
}

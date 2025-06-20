import { Controller, Get } from "@nestjs/common";
import { FileService } from "./file.service";

@Controller("")
export class FileController {
  constructor(private fileService: FileService) {}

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
}

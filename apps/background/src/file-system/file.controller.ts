import { Controller, Get } from "@nestjs/common";
import { FileService } from "./file.service";

@Controller("")
export class FileController {
  constructor(private fileService: FileService) {}

  @Get("list")
  async onGetFiles() {
    console.log("xx");
    try {
      const files = await this.fileService.getFileNames(
        "/home/drobot/localData/map/TEST_MAP/",
        ".dat"
      );
      console.log(files);
      //   return { files };
      //   client.send(JSON.stringify({ type: "fileList", files }));
    } catch (error) {
      //   client.send(JSON.stringify({ type: "error", message: error.message }));
    }
  }
}

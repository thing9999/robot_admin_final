import { Module } from "@nestjs/common";
import { AppService } from "./app.service";
import { ValkeyModule } from "./valkey/valkey.module";
import { UploadModule } from "./upload/upload.module";
import { UploadController } from "./upload/upload.controller";
import { MsgModule } from "./msg/msg.module";
import { AppController } from "./app.controller";
import { SubmapService } from "./submap/submap.service";
import { SubmapModule } from "./submap/submap.module";
import { FileController } from "./file-system/file.controller";
import { FileModule } from "./file-system/file.module";
import { FileService } from "./file-system/file.service";

@Module({
  imports: [ValkeyModule, UploadModule, MsgModule, SubmapModule, FileModule],
  controllers: [UploadController, AppController, FileController],
  providers: [AppService, SubmapService, FileService],
})
export class AppModule {}

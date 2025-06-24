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
import { ConfigModule } from "@nestjs/config";
import { ValkeyService } from "./valkey/valkey.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV}` || `.env.robot`,
    }),
    ValkeyModule,
    UploadModule,
    SubmapModule,
    FileModule,
    MsgModule,
  ],
  controllers: [UploadController, AppController, FileController],
  providers: [AppService, SubmapService, FileService, ValkeyService],
})
export class AppModule {}

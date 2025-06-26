import { Module } from "@nestjs/common";
import { FileService } from "./file.service";
import { ValkeyModule } from "src/valkey/valkey.module";

@Module({
  imports: [ValkeyModule],
  providers: [FileService],
  exports: [FileService],
})
export class FileModule {}

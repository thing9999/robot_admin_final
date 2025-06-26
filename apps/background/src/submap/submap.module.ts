import { Module } from "@nestjs/common";
import { SubmapController } from "./submap.controller";
import Valkey from "iovalkey";
import { ValkeyModule } from "src/valkey/valkey.module";
@Module({
  imports: [ValkeyModule],
  controllers: [SubmapController],
  providers: [],
})
export class SubmapModule {}

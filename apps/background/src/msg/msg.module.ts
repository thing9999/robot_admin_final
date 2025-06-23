import { Module } from "@nestjs/common";
import { MsgGateway } from "./msg.gateway";
import { Redis } from "iovalkey";
import { ValkeyModule } from "src/valkey/valkey.module";

@Module({
  imports: [ValkeyModule],
  controllers: [],
  providers: [MsgGateway],
})
export class MsgModule {}

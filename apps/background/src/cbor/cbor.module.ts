import { Module } from "@nestjs/common";
import { CborService } from "./cbor.service";

@Module({
  imports: [],
  providers: [],
  exports: [CborService],
})
export class CborModule {}

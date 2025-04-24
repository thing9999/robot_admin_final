import { Module } from "@nestjs/common";
import { SubmapController } from "./submap.controller";
import Valkey from "iovalkey";
@Module({
  controllers: [SubmapController],
  providers: [
    {
      provide: "VALKEY", // 발행용 클라이언트
      useFactory: () => {
        const client = new Valkey({
          host: "10.231.181.187",
          port: 6379,
        });
        client.on("error", (err) =>
          console.error("발행 클라이언트 오류:", err)
        );
        return client;
      },
    },
  ],
})
export class SubmapModule {}

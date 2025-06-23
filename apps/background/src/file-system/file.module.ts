import { Module } from "@nestjs/common";
import { FileService } from "./file.service";
import Valkey from "iovalkey";

@Module({
  imports: [],
  providers: [
    FileService,
    {
      provide: "sub", // 발행용 클라이언트
      useFactory: () => {
        const client = new Valkey({
          host: "10.231.181.187",
          port: 6379,
        });
        client.on("error", (err) =>
          console.error("구독 클라이언트 오류:", err)
        );
        return client;
      },
    },
    {
      provide: "pub", // 발행용 클라이언트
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
  exports: [FileService],
})
export class FileModule {}

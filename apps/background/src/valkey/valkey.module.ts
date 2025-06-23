import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { Redis } from "iovalkey";
import { ValkeyService } from "./valkey.service";

@Module({
  imports: [], // Remove ConfigModule import, rely on global ConfigModule
  providers: [
    ValkeyService,
    {
      provide: "VALKEY_PUB_CLIENT",
      useFactory: (configService: ConfigService) => {
        console.log(
          "Creating Valkey pub client with host:",
          configService.get("VALKEY_HOST")
        );
        return new Redis({
          host: configService.get<string>("VALKEY_HOST"),
          port: configService.get<number>("VALKEY_PORT"),
        });
      },
      inject: [ConfigService],
    },
    {
      provide: "VALKEY_SUB_CLIENT",
      useFactory: (configService: ConfigService) => {
        console.log(
          "Creating Valkey sub client with host:",
          configService.get("VALKEY_HOST")
        );
        return new Redis({
          host: configService.get<string>("VALKEY_HOST"),
          port: configService.get<number>("VALKEY_PORT"),
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: [ValkeyService, "VALKEY_PUB_CLIENT", "VALKEY_SUB_CLIENT"], // Export clients
})
export class ValkeyModule {}

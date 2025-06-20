import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { CustomWsAdapter } from "./msg/ws-adapter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useWebSocketAdapter(new CustomWsAdapter(app));
  app.enableCors();
  await app.listen(3000);
}

bootstrap();

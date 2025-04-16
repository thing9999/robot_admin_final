import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { ValkeyModule } from './valkey/valkey.module';
import { UploadModule } from './upload/upload.module';
import { UploadController } from './upload/upload.controller';
import { MsgModule } from './msg/msg.module';
import { AppController } from './app.controller';

@Module({
  imports: [ValkeyModule, UploadModule, MsgModule],
  controllers: [UploadController, AppController],
  providers: [AppService],
})
export class AppModule {}

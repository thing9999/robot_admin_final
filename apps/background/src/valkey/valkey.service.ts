import { Inject, Injectable, Logger } from "@nestjs/common";
import Redis from "iovalkey";

@Injectable()
export class ValkeyService {
  private readonly logger = new Logger(ValkeyService.name);
  private messageHandlers: Map<
    string,
    Array<(channel: string, message: string) => void>
  > = new Map();

  constructor(
    @Inject("VALKEY_PUB_CLIENT") private readonly pubClient: Redis,
    @Inject("VALKEY_SUB_CLIENT") private readonly subClient: Redis
  ) {
    // 메시지 이벤트 핸들러 설정
    this.subClient.on("message", (channel: string, message: string) => {
      const handlers = this.messageHandlers.get(channel) || [];
      handlers.forEach((handler) => handler(channel, message));
    });
  }

  async pub(channel: string, message: string): Promise<void> {
    try {
      await this.pubClient.publish(channel, message);
      this.logger.log(`발행 성공: ${channel}`);
    } catch (error) {
      this.logger.error(`발행 오류: ${channel} - ${error.message}`);
      throw error;
    }
  }

  async sub(channel: string): Promise<void> {
    try {
      await this.subClient.subscribe(channel);
      this.logger.log(`구독 성공: ${channel}`);
    } catch (error) {
      this.logger.error(`구독 오류: ${channel} - ${error.message}`);
      throw error;
    }
  }

  addMessageHandler(
    channel: string,
    handler: (channel: string, message: string) => void
  ): void {
    try {
      if (!this.messageHandlers.has(channel)) {
        this.messageHandlers.set(channel, []);
      }
      const handlers = this.messageHandlers.get(channel)!;
      if (!handlers.includes(handler)) {
        handlers.push(handler);
        this.logger.log(`메시지 핸들러 추가: ${channel}`);
      }
    } catch (error) {
      this.logger.error(`핸들러 추가 오류: ${channel} - ${error.message}`);
      throw error;
    }
  }

  removeMessageHandler(
    channel: string,
    handler: (channel: string, message: string) => void
  ): void {
    try {
      const handlers = this.messageHandlers.get(channel);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index !== -1) {
          handlers.splice(index, 1);
          this.logger.log(`메시지 핸들러 제거: ${channel}`);
          if (handlers.length === 0) {
            this.messageHandlers.delete(channel);
          }
        }
      }
    } catch (error) {
      this.logger.error(`핸들러 제거 오류: ${channel} - ${error.message}`);
      throw error;
    }
  }
}

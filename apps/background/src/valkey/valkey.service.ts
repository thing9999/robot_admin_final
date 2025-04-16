import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'iovalkey';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ValkeyService {
  private readonly logger = new Logger(ValkeyService.name);

  constructor(
    @Inject('VALKEY_PUBLISHER') private readonly publisher: Redis,
    @Inject('VALKEY_SUBSCRIBER') private readonly subscriber: Redis,
  ) {
    // 구독 초기화
    this.subscriber.subscribe('scan', (err, count) => {
      if (err) {
        this.logger.error('구독 실패:', err);
        return;
      }
      this.logger.log(`채널 구독 성공: ${count} 채널`);
    });

    // 메시지 수신 리스너
    this.subscriber.on('scan', (channel, message) => {
      console.log(`[${channel}] 메시지 수신: ${message}`);
    });
  }

  // 특정 채널을 구독하는 메서드
  async subscribeToChannel(channel: string): Promise<void> {
    try {
      await this.subscriber.subscribe(channel);
      this.logger.log(`채널 구독 성공: ${channel}`);
    } catch (err) {
      this.logger.error(`채널 구독 실패 [${channel}]:`, err);
      throw err;
    }
  }

  // 메시지 수신 시 콜백을 등록하는 메서드
  onMessage(callback: (channel: string, message: string) => void): void {
    this.subscriber.on('message', (channel, message) => {
      this.logger.log(`[${channel}] 메시지 수신: ${message}`);
      callback(channel, message);
    });
  }

  // 메시지 발행 메서드
  async publishMessage(channel: string, message: string): Promise<number> {
    return this.publisher.publish(channel, message);
  }
}

import { Inject, Injectable, Logger } from "@nestjs/common";
import Redis from "iovalkey";

@Injectable()
export class ValkeyService {
  constructor(
    @Inject("VALKEY_PUB_CLIENT") private readonly pubClient: Redis,
    @Inject("VALKEY_SUB_CLIENT") private readonly subClient: Redis
  ) {}

  async pub(channel: string, message: string): Promise<void> {
    try {
      await this.pubClient.publish(channel, message);
      console.log(`Published to ${channel}`);
    } catch (error) {
      console.error(`Publish error: ${error.message}`);
      throw error;
    }
  }

  sub(
    channel: string,
    callback: (channel: string, message: string) => void
  ): void {
    try {
      this.subClient.subscribe(channel, (err, count) => {
        if (err) throw err;
        console.log(`Subscribed to ${channel}, count: ${count}`);
      });
      this.subClient.on("message", (subChannel, message) => {
        if (subChannel === channel) callback(subChannel, message);
      });
    } catch (error) {
      console.error(`Subscribe error: ${error.message}`);
      throw error;
    }
  }
}

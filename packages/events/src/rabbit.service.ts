import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { EXCHANGES } from '@freecash/common';
import { v4 as uuidv4 } from 'uuid';

type MessageHandler = (payload: unknown) => Promise<void>;

@Injectable()
export class RabbitService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitService.name);
  private connection: amqp.ChannelModel | null = null;
  private channel: amqp.Channel | null = null;
  private handlers = new Map<string, MessageHandler[]>();

  async onModuleInit() {
    try {
      const url = process.env.RABBITMQ_URL || 'amqp://freecash:freecash@localhost:5672';
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();

      for (const exchange of Object.values(EXCHANGES)) {
        await this.channel.assertExchange(exchange, 'topic', { durable: true });
      }

      this.logger.log('RabbitMQ connected');
    } catch (error) {
      this.logger.warn('RabbitMQ unavailable, events will be logged only');
    }
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }

  async publish(exchange: string, routingKey: string, payload: unknown): Promise<void> {
    const message = { ...(payload as object), eventId: uuidv4(), timestamp: new Date() };

    if (!this.channel) {
      this.logger.debug(`[offline] ${exchange}/${routingKey}: ${JSON.stringify(message)}`);
      await this.invokeLocalHandlers(`${exchange}:${routingKey}`, message);
      return;
    }

    this.channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(message)),
      { persistent: true, contentType: 'application/json' },
    );

    this.logger.debug(`Published ${exchange}/${routingKey}`);
  }

  async subscribe(
    exchange: string,
    routingKey: string,
    queue: string,
    handler: MessageHandler,
  ): Promise<void> {
    const key = `${exchange}:${routingKey}`;
    const existing = this.handlers.get(key) || [];
    existing.push(handler);
    this.handlers.set(key, existing);

    if (!this.channel) return;

    await this.channel.assertQueue(queue, { durable: true });
    await this.channel.bindQueue(queue, exchange, routingKey);

    await this.channel.consume(queue, async (msg) => {
      if (!msg) return;
      try {
        const payload = JSON.parse(msg.content.toString());
        await handler(payload);
        this.channel?.ack(msg);
      } catch (error) {
        this.logger.error(`Handler error for ${routingKey}`, error);
        this.channel?.nack(msg, false, false);
      }
    });

    this.logger.log(`Subscribed to ${exchange}/${routingKey} on queue ${queue}`);
  }

  private async invokeLocalHandlers(key: string, payload: unknown): Promise<void> {
    const handlers = this.handlers.get(key) || [];
    for (const handler of handlers) {
      await handler(payload);
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';

/**
 * Thin wrapper around AmqpConnection with the publish and request/reply
 * patterns already set up. Generalized from the NestJS <-> Python worker
 * request/reply pattern used for automatic planning.
 */
@Injectable()
export class RabbitmqService {
  private readonly logger = new Logger(RabbitmqService.name);
  private readonly exchange: string;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private readonly configService: ConfigService,
  ) {
    this.exchange = this.configService.get<string>('rabbitmq.exchange')!;
  }

  /** Fire-and-forget publish (pub/sub or work-queue style). */
  async publish(routingKey: string, payload: unknown): Promise<void> {
    await this.amqpConnection.publish(this.exchange, routingKey, payload);
  }

  /**
   * Request/reply: publishes and awaits a correlated response.
   * Mirrors the pattern used for the NestJS <-> Python planning worker.
   */
  async request<TResponse = unknown>(
    routingKey: string,
    payload: unknown,
    timeoutMs = 30_000,
  ): Promise<TResponse> {
    const correlationId = uuid();
    this.logger.debug(`RPC request ${routingKey} [${correlationId}]`);

    return this.amqpConnection.request<TResponse>({
      exchange: this.exchange,
      routingKey,
      payload,
      correlationId,
      timeout: timeoutMs,
    });
  }
}

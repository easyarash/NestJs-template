import { Module } from '@nestjs/common';
import { RabbitMQModule as GoLevelUpRabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitmqService } from './rabbitmq.service';

@Module({
  imports: [
    GoLevelUpRabbitMQModule.forRootAsync(GoLevelUpRabbitMQModule, {
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        exchanges: [
          {
            name: config.get<string>('rabbitmq.exchange')!,
            type: 'topic',
          },
        ],
        uri: config.get<string>('rabbitmq.uri')!,
        connectionInitOptions: { wait: false },
      }),
    }),
  ],
  providers: [RabbitmqService],
  exports: [RabbitmqService, GoLevelUpRabbitMQModule],
})
export class RabbitmqModule {}

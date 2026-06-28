import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@freecash/database';
import { RabbitModule } from '@freecash/events';
import { WalletModule } from '@freecash/wallet';
import { RewardsModule } from '@freecash/rewards';

@Module({
  imports: [ConfigModule.forRoot(), PrismaModule, RabbitModule, WalletModule, RewardsModule],
})
class RewardWorkerModule {}

async function bootstrap() {
  const app = await NestFactory.create(RewardWorkerModule);
  await app.init();
  console.log('Reward worker started');
}

bootstrap();

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@freecash/database';
import { RabbitModule } from '@freecash/events';
import { FraudModule } from '@freecash/fraud';

@Module({
  imports: [ConfigModule.forRoot(), PrismaModule, RabbitModule, FraudModule],
})
class FraudWorkerModule {}

async function bootstrap() {
  const app = await NestFactory.create(FraudWorkerModule);
  await app.init();
  console.log('Fraud worker started');
}

bootstrap();

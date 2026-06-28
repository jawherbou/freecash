import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@freecash/database';
import { RabbitModule } from '@freecash/events';
import { NotificationsModule } from '@freecash/notifications';

@Module({
  imports: [ConfigModule.forRoot(), PrismaModule, RabbitModule, NotificationsModule],
})
class NotificationWorkerModule {}

async function bootstrap() {
  const app = await NestFactory.create(NotificationWorkerModule);
  await app.init();
  console.log('Notification worker started');
}

bootstrap();

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '@freecash/database';
import { RabbitModule } from '@freecash/events';
import { AuthModule, JwtAuthGuard } from '@freecash/auth';
import { UsersModule } from '@freecash/users';
import { OffersModule } from '@freecash/offers';
import { WalletModule } from '@freecash/wallet';
import { RewardsModule } from '@freecash/rewards';
import { FraudModule } from '@freecash/fraud';
import { NotificationsModule } from '@freecash/notifications';
import { RolesGuard } from '@freecash/common';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RabbitModule,
    AuthModule,
    UsersModule,
    OffersModule,
    WalletModule,
    RewardsModule,
    FraudModule,
    NotificationsModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}

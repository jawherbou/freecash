import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '@freecash/database';
import { EXCHANGES, ROUTING_KEYS } from '@freecash/common';
import { RabbitService, RewardGranted, WalletUpdated } from '@freecash/events';

@Injectable()
export class NotificationsService implements OnModuleInit {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private rabbit: RabbitService,
  ) {}

  async onModuleInit() {
    await this.rabbit.subscribe(
      EXCHANGES.REWARD,
      ROUTING_KEYS.REWARD_GRANTED,
      'notification-reward-queue',
      (payload) => this.handleRewardGranted(payload as RewardGranted),
    );

    await this.rabbit.subscribe(
      EXCHANGES.WALLET,
      ROUTING_KEYS.WALLET_UPDATED,
      'notification-wallet-queue',
      (payload) => this.handleWalletUpdated(payload as WalletUpdated),
    );
  }

  async handleRewardGranted(event: RewardGranted) {
    const message = `You earned $${event.amount.toFixed(2)}! Reward credited to your wallet.`;
    this.logger.log(`Notification to ${event.userId}: ${message}`);

    await this.prisma.event.create({
      data: {
        type: 'NOTIFICATION',
        payload: { userId: event.userId, type: 'REWARD_GRANTED', message },
      },
    });

    await this.rabbit.publish(EXCHANGES.NOTIFICATION, ROUTING_KEYS.NOTIFICATION_SENT, {
      userId: event.userId,
      type: 'REWARD_GRANTED',
      message,
    });
  }

  async handleWalletUpdated(event: WalletUpdated) {
    if (event.type !== 'REWARD') return;

    const message = `Wallet updated. New balance: $${event.balance.toFixed(2)}`;
    this.logger.log(`Wallet notification to ${event.userId}: ${message}`);
  }
}

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '@freecash/database';
import { EXCHANGES, ROUTING_KEYS } from '@freecash/common';
import { RabbitService, FraudCheckPassed } from '@freecash/events';
import { WalletService } from '@freecash/wallet';

@Injectable()
export class RewardsService implements OnModuleInit {
  private readonly logger = new Logger(RewardsService.name);

  constructor(
    private prisma: PrismaService,
    private rabbit: RabbitService,
    private wallet: WalletService,
  ) {}

  async onModuleInit() {
    await this.rabbit.subscribe(
      EXCHANGES.FRAUD,
      ROUTING_KEYS.FRAUD_CHECK_PASSED,
      'reward-worker-queue',
      (payload) => this.handleFraudPassed(payload as FraudCheckPassed),
    );
  }

  async handleFraudPassed(event: FraudCheckPassed) {
    this.logger.log(`Granting reward to user ${event.userId} for offer ${event.offerId}`);

    const existing = await this.prisma.reward.findFirst({
      where: { userId: event.userId, offerId: event.offerId },
    });

    if (existing) {
      this.logger.warn(`Reward already granted for user ${event.userId}, offer ${event.offerId}`);
      return;
    }

    await this.prisma.reward.create({
      data: {
        userId: event.userId,
        offerId: event.offerId,
        amount: event.amount,
      },
    });

    await this.wallet.credit(
      event.userId,
      event.amount,
      'REWARD',
      event.offerId,
      `Reward for offer ${event.offerId}`,
    );

    await this.rabbit.publish(EXCHANGES.REWARD, ROUTING_KEYS.REWARD_GRANTED, {
      userId: event.userId,
      offerId: event.offerId,
      amount: event.amount,
    });

    await this.prisma.event.create({
      data: {
        type: 'REWARD_GRANTED',
        payload: { userId: event.userId, offerId: event.offerId, amount: event.amount },
      },
    });
  }

  async getUserRewards(userId: string) {
    const rewards = await this.prisma.reward.findMany({
      where: { userId },
      include: { offer: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return rewards.map((r) => ({
      id: r.id,
      amount: Number(r.amount),
      offerTitle: r.offer.title,
      createdAt: r.createdAt,
    }));
  }
}

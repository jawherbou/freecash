import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '@freecash/database';
import { EXCHANGES, ROUTING_KEYS, FraudSignals } from '@freecash/common';
import { RabbitService, FraudCheckRequested } from '@freecash/events';
import { calculateScore as computeFraudScore, FRAUD_THRESHOLD } from './fraud-rules';

@Injectable()
export class FraudService implements OnModuleInit {
  private readonly logger = new Logger(FraudService.name);

  constructor(
    private prisma: PrismaService,
    private rabbit: RabbitService,
  ) {}

  async onModuleInit() {
    await this.rabbit.subscribe(
      EXCHANGES.FRAUD,
      ROUTING_KEYS.FRAUD_CHECK_REQUESTED,
      'fraud-worker-queue',
      (payload) => this.handleFraudCheck(payload as FraudCheckRequested),
    );
  }

  calculateScore(signals: FraudSignals): number {
    return computeFraudScore(signals);
  }

  async handleFraudCheck(event: FraudCheckRequested) {
    this.logger.log(`Fraud check for user ${event.userId}, offer ${event.offerId}`);

    const score = this.calculateScore(event.signals);
    const decision = score >= FRAUD_THRESHOLD ? 'REJECTED' : 'APPROVED';

    await this.prisma.fraudCheck.create({
      data: {
        userId: event.userId,
        offerId: event.offerId,
        score,
        decision,
        signals: event.signals as object,
      },
    });

    if (decision === 'APPROVED') {
      await this.rabbit.publish(EXCHANGES.FRAUD, ROUTING_KEYS.FRAUD_CHECK_PASSED, {
        userId: event.userId,
        offerId: event.offerId,
        trackingId: event.trackingId,
        amount: event.amount,
        score,
      });

      await this.prisma.offerSession.updateMany({
        where: { trackingId: event.trackingId },
        data: { status: 'COMPLETED' },
      });
    } else {
      await this.rabbit.publish(EXCHANGES.FRAUD, ROUTING_KEYS.FRAUD_CHECK_FAILED, {
        userId: event.userId,
        offerId: event.offerId,
        trackingId: event.trackingId,
        score,
        reason: `Fraud score ${score} exceeds threshold ${FRAUD_THRESHOLD}`,
      });

      await this.prisma.offerSession.updateMany({
        where: { trackingId: event.trackingId },
        data: { status: 'FRAUD_REJECTED' },
      });
    }

    this.logger.log(`Fraud check result: ${decision} (score: ${score})`);
  }
}

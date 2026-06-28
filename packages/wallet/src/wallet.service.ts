import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@freecash/database';
import { AuthenticatedUser, EXCHANGES, ROUTING_KEYS, InsufficientBalanceError } from '@freecash/common';
import { RabbitService } from '@freecash/events';
import { WithdrawDto } from './dto';

@Injectable()
export class WalletService {
  constructor(
    private prisma: PrismaService,
    private rabbit: RabbitService,
  ) {}

  async getBalance(userId: string): Promise<number> {
    const result = await this.prisma.transaction.aggregate({
      where: { userId },
      _sum: { amount: true },
    });
    return Number(result._sum.amount ?? 0);
  }

  async getWallet(user: AuthenticatedUser) {
    const balance = await this.getBalance(user.id);

    const pending = await this.prisma.withdrawal.aggregate({
      where: { userId: user.id, status: { in: ['PENDING', 'PROCESSING'] } },
      _sum: { amount: true },
    });

    return {
      balance,
      pendingWithdrawals: Number(pending._sum.amount ?? 0),
      currency: 'USD',
    };
  }

  async getHistory(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where: { userId } }),
    ]);

    return {
      data: transactions.map((t) => ({
        id: t.id,
        amount: Number(t.amount),
        type: t.type,
        description: t.description,
        createdAt: t.createdAt,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async credit(
    userId: string,
    amount: number,
    type: 'REWARD' | 'BONUS' | 'ADJUSTMENT',
    referenceId?: string,
    description?: string,
  ): Promise<{ transaction: { id: string; amount: unknown; type: string }; balance: number }> {
    const transaction = await this.prisma.transaction.create({
      data: {
        userId,
        amount,
        type,
        referenceId,
        description,
      },
    });

    const balance = await this.getBalance(userId);

    await this.rabbit.publish(EXCHANGES.WALLET, ROUTING_KEYS.WALLET_UPDATED, {
      userId,
      amount,
      type,
      balance,
    });

    return { transaction, balance };
  }

  async withdraw(user: AuthenticatedUser, dto: WithdrawDto) {
    const balance = await this.getBalance(user.id);

    if (dto.amount > balance) {
      throw new InsufficientBalanceError();
    }

    if (dto.amount < 5) {
      throw new BadRequestException('Minimum withdrawal is $5.00');
    }

    const withdrawal = await this.prisma.withdrawal.create({
      data: {
        userId: user.id,
        amount: dto.amount,
        method: dto.method,
        status: 'PENDING',
      },
    });

    await this.prisma.transaction.create({
      data: {
        userId: user.id,
        amount: -dto.amount,
        type: 'WITHDRAWAL',
        referenceId: withdrawal.id,
        description: `Withdrawal via ${dto.method}`,
      },
    });

    await this.rabbit.publish(EXCHANGES.WALLET, ROUTING_KEYS.WITHDRAWAL_REQUESTED, {
      userId: user.id,
      withdrawalId: withdrawal.id,
      amount: dto.amount,
      method: dto.method,
    });

    const newBalance = await this.getBalance(user.id);

    return {
      withdrawalId: withdrawal.id,
      amount: dto.amount,
      status: withdrawal.status,
      balance: newBalance,
    };
  }
}

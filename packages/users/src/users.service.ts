import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@freecash/database';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        country: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getProfile(userId: string) {
    const user = await this.findById(userId);

    const txSum = await this.prisma.transaction.aggregate({
      where: { userId },
      _sum: { amount: true },
    });

    const rewardCount = await this.prisma.reward.count({ where: { userId } });

    return {
      ...user,
      balance: Number(txSum._sum.amount ?? 0),
      totalRewards: rewardCount,
    };
  }
}

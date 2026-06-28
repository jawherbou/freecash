import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { PrismaService } from '@freecash/database';
import { CACHE_KEYS, CACHE_TTL } from '@freecash/common';

@Injectable()
export class LeaderboardService {
  private redis: Redis | null = null;

  constructor(private prisma: PrismaService) {
    try {
      this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    } catch {
      this.redis = null;
    }
  }

  async getDaily() {
    const cacheKey = CACHE_KEYS.LEADERBOARD_DAILY;
    if (this.redis) {
      const cached = await this.redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    }

    const since = new Date();
    since.setHours(0, 0, 0, 0);

    const leaderboard = await this.getLeaderboardSince(since);

    if (this.redis) {
      await this.redis.set(cacheKey, JSON.stringify(leaderboard), 'EX', CACHE_TTL.LEADERBOARD);
    }

    return leaderboard;
  }

  async getMonthly() {
    const cacheKey = CACHE_KEYS.LEADERBOARD_MONTHLY;
    if (this.redis) {
      const cached = await this.redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    }

    const since = new Date();
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const leaderboard = await this.getLeaderboardSince(since);

    if (this.redis) {
      await this.redis.set(cacheKey, JSON.stringify(leaderboard), 'EX', CACHE_TTL.LEADERBOARD);
    }

    return leaderboard;
  }

  private async getLeaderboardSince(since: Date) {
    const results = await this.prisma.reward.groupBy({
      by: ['userId'],
      where: { createdAt: { gte: since } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 50,
    });

    const userIds = results.map((r) => r.userId);
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, username: true },
    });

    const userMap = new Map(users.map((u) => [u.id, u.username]));

    return results.map((r, index) => ({
      rank: index + 1,
      username: userMap.get(r.userId) || 'Anonymous',
      totalEarned: Number(r._sum.amount ?? 0),
    }));
  }
}

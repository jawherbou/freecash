import { Module } from '@nestjs/common';
import { WalletModule } from '@freecash/wallet';
import { RewardsService } from './rewards.service';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardController } from './leaderboard.controller';

@Module({
  imports: [WalletModule],
  controllers: [LeaderboardController],
  providers: [RewardsService, LeaderboardService],
  exports: [RewardsService, LeaderboardService],
})
export class RewardsModule {}

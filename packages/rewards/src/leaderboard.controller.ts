import { Controller, Get } from '@nestjs/common';
import { Public } from '@freecash/common';
import { LeaderboardService } from './leaderboard.service';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private leaderboardService: LeaderboardService) {}

  @Public()
  @Get('daily')
  getDaily() {
    return this.leaderboardService.getDaily();
  }

  @Public()
  @Get('monthly')
  getMonthly() {
    return this.leaderboardService.getMonthly();
  }
}

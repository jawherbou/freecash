import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '@freecash/common';
import { WalletService } from './wallet.service';
import { WithdrawDto } from './dto';

@Controller('wallet')
export class WalletController {
  constructor(private walletService: WalletService) {}

  @Get()
  getWallet(@CurrentUser() user: AuthenticatedUser) {
    return this.walletService.getWallet(user);
  }

  @Get('history')
  getHistory(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.walletService.getHistory(user.id, page || 1, limit || 20);
  }

  @Post('withdraw')
  withdraw(@CurrentUser() user: AuthenticatedUser, @Body() dto: WithdrawDto) {
    return this.walletService.withdraw(user, dto);
  }
}

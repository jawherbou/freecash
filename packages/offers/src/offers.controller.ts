import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { Public, CurrentUser, AuthenticatedUser, Roles } from '@freecash/common';
import { Role } from '@freecash/database';
import { OffersService } from './offers.service';
import { CreateOfferDto, StartOfferDto, CompleteOfferDto } from './dto';

@Controller('offers')
export class OffersController {
  constructor(private offersService: OffersService) {}

  @Public()
  @Get()
  findAll(@Query('country') country?: string) {
    return this.offersService.findAll(country);
  }

  @Post('start')
  startOffer(@CurrentUser() user: AuthenticatedUser, @Body() dto: StartOfferDto) {
    return this.offersService.startOffer(user, dto);
  }

  @Post('complete')
  completeOffer(@CurrentUser() user: AuthenticatedUser, @Body() dto: CompleteOfferDto) {
    return this.offersService.completeOffer(user, dto);
  }

  @Roles(Role.ADVERTISER, Role.ADMIN)
  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateOfferDto) {
    return this.offersService.create(user, dto);
  }

  @Public()
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.offersService.findById(id);
  }
}

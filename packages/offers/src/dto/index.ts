import { IsString, IsOptional, IsArray, IsNumber, IsBoolean, Min } from 'class-validator';

export class CreateOfferDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  reward: number;

  @IsNumber()
  @Min(0)
  payout: number;

  @IsArray()
  @IsString({ each: true })
  countryCodes: string[];
}

export class StartOfferDto {
  @IsString()
  offerId: string;
}

export class CompleteOfferDto {
  @IsString()
  offerId: string;

  @IsString()
  trackingId: string;

  @IsOptional()
  deviceFingerprint?: string;

  @IsOptional()
  ipAddress?: string;
}

export class OfferResponseDto {
  id: string;
  title: string;
  description?: string | null;
  reward: number;
  payout: number;
  countryCodes: string[];
  active: boolean;
}

export class StartOfferResponseDto {
  trackingId: string;
  offerId: string;
  startedAt: Date;
}

export class CompleteOfferResponseDto {
  trackingId: string;
  status: string;
  message: string;
}

import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class WithdrawDto {
  @IsNumber()
  @Min(1)
  amount: number;

  @IsString()
  method: string;
}

export class WalletResponseDto {
  balance: number;
  pendingWithdrawals: number;
  currency: string;
}

export class TransactionResponseDto {
  id: string;
  amount: number;
  type: string;
  description?: string | null;
  createdAt: Date;
}

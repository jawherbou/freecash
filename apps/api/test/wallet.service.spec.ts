import { Test, TestingModule } from '@nestjs/testing';
import { WalletService } from '@freecash/wallet';
import { PrismaService } from '@freecash/database';
import { RabbitService } from '@freecash/events';

describe('WalletService (unit)', () => {
  let service: WalletService;
  const mockPrisma = {
    transaction: {
      aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 100 } }),
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn(),
    },
    withdrawal: {
      aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 0 } }),
      create: jest.fn(),
    },
  };
  const mockRabbit = { publish: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RabbitService, useValue: mockRabbit },
      ],
    }).compile();

    service = module.get<WalletService>(WalletService);
  });

  it('should calculate balance from ledger', async () => {
    const balance = await service.getBalance('user-1');
    expect(balance).toBe(100);
  });
});

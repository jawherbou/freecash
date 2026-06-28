import { PrismaClient, Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@freecash.com' },
    update: {},
    create: {
      email: 'admin@freecash.com',
      username: 'admin',
      passwordHash,
      country: 'US',
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@test.com' },
    update: {},
    create: {
      email: 'user@test.com',
      username: 'testuser',
      passwordHash,
      country: 'US',
      role: Role.USER,
      status: UserStatus.ACTIVE,
    },
  });

  const advertiser = await prisma.user.upsert({
    where: { email: 'advertiser@test.com' },
    update: {},
    create: {
      email: 'advertiser@test.com',
      username: 'advertiser',
      passwordHash,
      country: 'US',
      role: Role.ADVERTISER,
      status: UserStatus.ACTIVE,
    },
  });

  const offers = await Promise.all([
    prisma.offer.upsert({
      where: { id: 'seed-offer-1' },
      update: {},
      create: {
        id: 'seed-offer-1',
        advertiserId: advertiser.id,
        title: 'Complete Survey - Tech Habits',
        description: 'Share your tech usage habits and earn rewards',
        reward: 2.50,
        payout: 5.00,
        countryCodes: ['US', 'CA', 'GB'],
        active: true,
      },
    }),
    prisma.offer.upsert({
      where: { id: 'seed-offer-2' },
      update: {},
      create: {
        id: 'seed-offer-2',
        advertiserId: advertiser.id,
        title: 'Install & Play - Puzzle Quest',
        description: 'Download the game and reach level 10',
        reward: 15.00,
        payout: 25.00,
        countryCodes: ['US'],
        active: true,
      },
    }),
    prisma.offer.upsert({
      where: { id: 'seed-offer-3' },
      update: {},
      create: {
        id: 'seed-offer-3',
        advertiserId: advertiser.id,
        title: 'Sign Up - Streaming Service Trial',
        description: 'Start a free trial and earn instantly',
        reward: 8.00,
        payout: 12.00,
        countryCodes: ['US', 'CA'],
        active: true,
      },
    }),
  ]);

  console.log('Seed completed:', { admin: admin.email, user: user.email, offers: offers.length });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '@freecash/database';
import { AuthenticatedUser, EXCHANGES, ROUTING_KEYS, FraudSignals } from '@freecash/common';
import { RabbitService } from '@freecash/events';
import { CreateOfferDto, StartOfferDto, CompleteOfferDto } from './dto';

@Injectable()
export class OffersService {
  constructor(
    private prisma: PrismaService,
    private rabbit: RabbitService,
  ) {}

  async findAll(country?: string) {
    const offers = await this.prisma.offer.findMany({
      where: {
        active: true,
        ...(country ? { countryCodes: { has: country } } : {}),
      },
      orderBy: { reward: 'desc' },
    });

    return offers.map((o) => ({
      ...o,
      reward: Number(o.reward),
      payout: Number(o.payout),
    }));
  }

  async findById(id: string) {
    const offer = await this.prisma.offer.findUnique({ where: { id } });
    if (!offer) throw new NotFoundException('Offer not found');
    return { ...offer, reward: Number(offer.reward), payout: Number(offer.payout) };
  }

  async create(advertiser: AuthenticatedUser, dto: CreateOfferDto) {
    if (advertiser.role !== 'ADVERTISER' && advertiser.role !== 'ADMIN') {
      throw new ForbiddenException('Only advertisers can create offers');
    }

    const offer = await this.prisma.offer.create({
      data: {
        advertiserId: advertiser.id,
        title: dto.title,
        description: dto.description,
        reward: dto.reward,
        payout: dto.payout,
        countryCodes: dto.countryCodes,
      },
    });

    return { ...offer, reward: Number(offer.reward), payout: Number(offer.payout) };
  }

  async startOffer(user: AuthenticatedUser, dto: StartOfferDto) {
    const offer = await this.prisma.offer.findUnique({ where: { id: dto.offerId } });

    if (!offer || !offer.active) {
      throw new NotFoundException('Offer not found or inactive');
    }

    if (!offer.countryCodes.includes(user.country)) {
      throw new BadRequestException('Offer not available in your country');
    }

    const trackingId = uuidv4();

    const session = await this.prisma.offerSession.create({
      data: {
        userId: user.id,
        offerId: dto.offerId,
        trackingId,
        status: 'STARTED',
      },
    });

    return {
      trackingId: session.trackingId,
      offerId: session.offerId,
      startedAt: session.startedAt,
    };
  }

  async completeOffer(user: AuthenticatedUser, dto: CompleteOfferDto) {
    const session = await this.prisma.offerSession.findUnique({
      where: { trackingId: dto.trackingId },
      include: { offer: true },
    });

    if (!session || session.userId !== user.id) {
      throw new NotFoundException('Offer session not found');
    }

    if (session.offerId !== dto.offerId) {
      throw new BadRequestException('Offer ID mismatch');
    }

    if (session.status !== 'STARTED') {
      throw new BadRequestException(`Offer session is ${session.status}`);
    }

    await this.prisma.offerSession.update({
      where: { id: session.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });

    const dbUser = await this.prisma.user.findUnique({ where: { id: user.id } });
    const accountAgeDays = dbUser
      ? Math.floor((Date.now() - dbUser.createdAt.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    const signals: FraudSignals = {
      deviceFingerprint: dto.deviceFingerprint,
      ipAddress: dto.ipAddress,
      accountAgeDays,
      vpnDetected: false,
      emulatorDetected: false,
      velocityScore: 0,
      multipleAccounts: false,
    };

    await this.rabbit.publish(EXCHANGES.OFFER, ROUTING_KEYS.OFFER_COMPLETED, {
      userId: user.id,
      offerId: dto.offerId,
      trackingId: dto.trackingId,
      amount: Number(session.offer.reward),
      signals,
    });

    await this.rabbit.publish(EXCHANGES.FRAUD, ROUTING_KEYS.FRAUD_CHECK_REQUESTED, {
      userId: user.id,
      offerId: dto.offerId,
      trackingId: dto.trackingId,
      amount: Number(session.offer.reward),
      signals,
    });

    return {
      trackingId: dto.trackingId,
      status: 'PENDING_FRAUD_CHECK',
      message: 'Offer completion submitted for verification',
    };
  }
}

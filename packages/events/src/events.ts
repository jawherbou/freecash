import { FraudSignals } from '@freecash/common';

export interface BaseEvent {
  eventId: string;
  timestamp: Date;
}

export interface OfferCompleted extends BaseEvent {
  userId: string;
  offerId: string;
  trackingId: string;
  amount: number;
  signals?: FraudSignals;
}

export interface FraudCheckRequested extends BaseEvent {
  userId: string;
  offerId: string;
  trackingId: string;
  amount: number;
  signals: FraudSignals;
}

export interface FraudCheckPassed extends BaseEvent {
  userId: string;
  offerId: string;
  trackingId: string;
  amount: number;
  score: number;
}

export interface FraudCheckFailed extends BaseEvent {
  userId: string;
  offerId: string;
  trackingId: string;
  score: number;
  reason: string;
}

export interface RewardGranted extends BaseEvent {
  userId: string;
  offerId: string;
  amount: number;
}

export interface WalletUpdated extends BaseEvent {
  userId: string;
  amount: number;
  type: string;
  balance: number;
}

export interface WithdrawalRequested extends BaseEvent {
  userId: string;
  withdrawalId: string;
  amount: number;
  method: string;
}

export interface NotificationSent extends BaseEvent {
  userId: string;
  type: string;
  message: string;
}

export type PlatformEvent =
  | OfferCompleted
  | FraudCheckRequested
  | FraudCheckPassed
  | FraudCheckFailed
  | RewardGranted
  | WalletUpdated
  | WithdrawalRequested
  | NotificationSent;

export const EXCHANGES = {
  OFFER: 'offer.exchange',
  REWARD: 'reward.exchange',
  WALLET: 'wallet.exchange',
  FRAUD: 'fraud.exchange',
  NOTIFICATION: 'notification.exchange',
} as const;

export const ROUTING_KEYS = {
  OFFER_COMPLETED: 'offer.completed',
  FRAUD_CHECK_REQUESTED: 'fraud.check.requested',
  FRAUD_CHECK_PASSED: 'fraud.check.passed',
  FRAUD_CHECK_FAILED: 'fraud.check.failed',
  REWARD_GRANTED: 'reward.granted',
  WALLET_UPDATED: 'wallet.updated',
  WITHDRAWAL_REQUESTED: 'wallet.withdrawal.requested',
  NOTIFICATION_SENT: 'notification.sent',
} as const;

export const CACHE_KEYS = {
  LEADERBOARD_DAILY: 'leaderboard:daily',
  LEADERBOARD_MONTHLY: 'leaderboard:monthly',
  OFFERS: 'offers:active',
  USER_PROFILE: (userId: string) => `user:profile:${userId}`,
  SESSION: (token: string) => `session:${token}`,
} as const;

export const CACHE_TTL = {
  LEADERBOARD: 300,
  OFFERS: 60,
  USER_PROFILE: 300,
  SESSION: 86400,
} as const;

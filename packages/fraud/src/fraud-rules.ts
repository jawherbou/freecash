import { FraudSignals } from '@freecash/common';

const FRAUD_THRESHOLD = 70;

export function calculateScore(signals: FraudSignals): number {
  let score = 0;

  if (signals.accountAgeDays !== undefined && signals.accountAgeDays < 1) {
    score += 30;
  }

  if (signals.vpnDetected) {
    score += 25;
  }

  if (signals.emulatorDetected) {
    score += 40;
  }

  if (signals.multipleAccounts) {
    score += 35;
  }

  if (signals.velocityScore !== undefined && signals.velocityScore > 5) {
    score += 20;
  }

  if (
    signals.accountAgeDays !== undefined &&
    signals.accountAgeDays < 1 &&
    signals.vpnDetected &&
    signals.multipleAccounts
  ) {
    score += 85;
  }

  return Math.min(score, 100);
}

export { FRAUD_THRESHOLD };

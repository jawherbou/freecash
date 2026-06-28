import { calculateScore } from './fraud-rules';

describe('FraudService (unit)', () => {
  it('should reject new account with VPN and multiple accounts', () => {
    const score = calculateScore({
      accountAgeDays: 0,
      vpnDetected: true,
      multipleAccounts: true,
      emulatorDetected: false,
      velocityScore: 0,
    });
    expect(score).toBeGreaterThanOrEqual(70);
  });

  it('should approve clean signals', () => {
    const score = calculateScore({
      accountAgeDays: 30,
      vpnDetected: false,
      multipleAccounts: false,
      emulatorDetected: false,
      velocityScore: 1,
    });
    expect(score).toBeLessThan(70);
  });
});

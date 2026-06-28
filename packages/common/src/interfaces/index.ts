export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
  role: string;
  country: string;
}

export interface FraudSignals {
  deviceFingerprint?: string;
  ipAddress?: string;
  vpnDetected?: boolean;
  emulatorDetected?: boolean;
  accountAgeDays?: number;
  velocityScore?: number;
  multipleAccounts?: boolean;
}

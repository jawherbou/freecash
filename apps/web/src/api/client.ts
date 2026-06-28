const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

class ApiClient {
  private accessToken: string | null = localStorage.getItem('accessToken');
  private refreshToken: string | null = localStorage.getItem('refreshToken');

  setTokens(tokens: AuthTokens) {
    this.accessToken = tokens.accessToken;
    this.refreshToken = tokens.refreshToken;
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  isAuthenticated() {
    return !!this.accessToken;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(error.message || 'Request failed');
    }

    if (res.status === 204) return {} as T;
    return res.json();
  }

  login(email: string, password: string) {
    return this.request<{ accessToken: string; refreshToken: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  register(email: string, username: string, password: string, country: string) {
    return this.request<{ accessToken: string; refreshToken: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, username, password, country }),
    });
  }

  getOffers(country?: string) {
    const query = country ? `?country=${country}` : '';
    return this.request<Offer[]>(`/offers${query}`);
  }

  startOffer(offerId: string) {
    return this.request<{ trackingId: string; offerId: string }>('/offers/start', {
      method: 'POST',
      body: JSON.stringify({ offerId }),
    });
  }

  completeOffer(offerId: string, trackingId: string) {
    return this.request<{ trackingId: string; status: string; message: string }>('/offers/complete', {
      method: 'POST',
      body: JSON.stringify({ offerId, trackingId }),
    });
  }

  getWallet() {
    return this.request<{ balance: number; pendingWithdrawals: number; currency: string }>('/wallet');
  }

  getWalletHistory() {
    return this.request<{ data: Transaction[]; total: number }>('/wallet/history');
  }

  withdraw(amount: number, method: string) {
    return this.request<{ withdrawalId: string; amount: number; status: string; balance: number }>('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount, method }),
    });
  }

  getProfile() {
    return this.request<UserProfile>('/users/me');
  }

  getLeaderboard(period: 'daily' | 'monthly') {
    return this.request<LeaderboardEntry[]>(`/leaderboard/${period}`);
  }
}

export interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  country: string;
}

export interface UserProfile extends User {
  balance: number;
  totalRewards: number;
  status: string;
  createdAt: string;
}

export interface Offer {
  id: string;
  title: string;
  description?: string;
  reward: number;
  payout: number;
  countryCodes: string[];
  active: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  type: string;
  description?: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  totalEarned: number;
}

export const api = new ApiClient();

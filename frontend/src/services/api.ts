import { User, LeaderboardEntry, MatchHistoryItem, QueueStatus } from '../types';

const API_BASE_URL = '/api/v1';

class ApiService {
  private token: string | null = localStorage.getItem('arenarush_token');

  public setToken(token: string | null) {
    selfToken = token;
    if (token) {
      localStorage.setItem('arenarush_token', token);
    } else {
      localStorage.removeItem('arenarush_token');
    }
  }

  public getToken(): string | null {
    return localStorage.getItem('arenarush_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      this.setToken(null);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'An unexpected error occurred' }));
      throw new Error(errorData.detail || errorData.message || 'Request failed');
    }

    return response.json();
  }

  // Auth Endpoints
  public async register(data: { username: string; email: string; password: string; avatar?: string }): Promise<User> {
    return this.request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  public async login(data: { username: string; password: string }): Promise<{ access_token: string; user_id: string; username: string }> {
    const res = await this.request<{ access_token: string; user_id: string; username: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setToken(res.access_token);
    return res;
  }

  public async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  // Matchmaking Endpoints
  public async joinQueue(): Promise<QueueStatus> {
    return this.request<QueueStatus>('/matchmaking/join', { method: 'POST' });
  }

  public async leaveQueue(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/matchmaking/leave', { method: 'POST' });
  }

  public async getQueueStatus(): Promise<QueueStatus> {
    return this.request<QueueStatus>('/matchmaking/status');
  }

  // Leaderboard & Match History
  public async getLeaderboard(limit = 50): Promise<{ top_players: LeaderboardEntry[]; total_count: number }> {
    return this.request<{ top_players: LeaderboardEntry[]; total_count: number }>(`/leaderboard?limit=${limit}`);
  }

  public async getMatchHistory(limit = 20): Promise<MatchHistoryItem[]> {
    return this.request<MatchHistoryItem[]>(`/matches/history?limit=${limit}`);
  }

  public async getUserProfile(userId: string): Promise<User> {
    return this.request<User>(`/users/profile/${userId}`);
  }
}

let selfToken: string | null = null;
export const api = new ApiService();

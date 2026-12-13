import { currentUser } from '@/data/mock/current-user';
import { simulate } from '@/services/api/mock-client';
import { http } from '@/services/http/client';
import type { User } from '@/types';

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string | null;
}

interface TokensDto {
  access_token: string;
  refresh_token: string | null;
}

const toSession = (dto: TokensDto): Session | null =>
  dto.access_token ? { accessToken: dto.access_token, refreshToken: dto.refresh_token } : null;

export const authService = {
  async login(email: string, password: string): Promise<Session> {
    const { data } = await http.post<TokensDto>('/auth/login', { email, password });
    const session = toSession(data);
    if (!session) throw new Error('Login failed');
    return session;
  },
  // Returns null when email confirmation is required before a session exists.
  async signup(name: string, email: string, password: string): Promise<Session | null> {
    const { data } = await http.post<TokensDto>('/auth/register', { name, email, password });
    return toSession(data);
  },
  async verifyEmail(email: string, code: string): Promise<Session> {
    const { data } = await http.post<TokensDto>('/auth/verify-otp', { email, token: code, type: 'signup' });
    const session = toSession(data);
    if (!session) throw new Error('Verification failed');
    return session;
  },
  async resendVerification(email: string): Promise<void> {
    await http.post('/auth/resend-verification', { email });
  },
  async forgotPassword(email: string): Promise<void> {
    await http.post('/auth/forgot-password', { email });
  },
  async logout(): Promise<void> {
    await http.post('/auth/logout');
  },
  // Social sign-in isn't wired to Supabase yet; these stay as mocks.
  continueWithGoogle(): Promise<AuthResponse> {
    return simulate({ user: currentUser, token: 'mock-token-google' }, 800);
  },
  continueWithApple(): Promise<AuthResponse> {
    return simulate({ user: currentUser, token: 'mock-token-apple' }, 800);
  },
};

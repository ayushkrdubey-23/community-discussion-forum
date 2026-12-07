export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name?: string | null;
    avatarUrl?: string | null;
    role: string;
  };
}

export interface JwtPayload {
  sub: string;
  role: string;
  type: 'access' | 'refresh';
  sessionId?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

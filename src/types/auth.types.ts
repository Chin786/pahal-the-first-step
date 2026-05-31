export type UserRole = 'citizen' | 'volunteer' | 'ngo' | 'admin';

export type AuthProvider = 'email' | 'google' | 'phone';

export interface User {
  id:          string;
  name:        string;           // display name
  email:       string;
  phone?:      string;
  avatar:      string | null;
  role:        UserRole;
  isVerified:  boolean;
  createdAt:   string;
}

export interface AuthTokens {
  accessToken:  string;
  refreshToken: string;
  expiresAt:    number;
}

export interface AuthState {
  user:            User | null;
  tokens:          AuthTokens | null;
  isAuthenticated: boolean;
  isLoading:       boolean;
  error:           string | null;
}

export interface OTPPayload {
  phone: string;
  otp:   string;
}

export interface AuthResponse {
  user:   User;
  tokens: AuthTokens;
}

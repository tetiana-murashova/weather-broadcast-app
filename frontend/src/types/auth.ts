export interface AuthUser {
  id: string;
  username: string;
}

export interface AuthState {
  token: string;
  user: AuthUser;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

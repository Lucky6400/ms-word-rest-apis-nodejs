export interface AuthenticatedUser {
  id: string;
  email: string;
  tokenVersion: number;
}

export interface UserDto {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokensResult {
  user: UserDto;
  accessToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  tokenVersion: number;
}

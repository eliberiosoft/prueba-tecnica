import type { Role } from '../users/role.enum';

export interface JwtPayload {
  sub: number;
  username: string;
  role: Role;
}

export const JWT_ALGORITHM = 'HS256';

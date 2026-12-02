import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PasswordHasher } from '../users/password-hasher.service';
import { UsersService } from '../users/users.service';
import type { AccessTokenDto } from './dto/access-token.dto';
import type { JwtPayload } from './jwt-payload';

export const INVALID_CREDENTIALS_MESSAGE = 'Usuario o contraseña incorrectos';

const UNKNOWN_USER_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$KtmcTYAy3SSo+S2SvtLqew$lx1ReoURKe7m8sPD//iANTdcXCo94ZsJHVgeVWUZwuk';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly hasher: PasswordHasher,
    private readonly jwt: JwtService,
  ) {}

  async login(username: string, password: string): Promise<AccessTokenDto> {
    const user = await this.users.findByUsername(username);
    const passwordMatches = await this.hasher.verify(
      user?.passwordHash ?? UNKNOWN_USER_HASH,
      password,
    );
    if (!user || !passwordMatches) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }
    const payload: JwtPayload = { sub: user.id, username: user.username, role: user.role };
    return { accessToken: await this.jwt.signAsync(payload) };
  }
}

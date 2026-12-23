import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';
import type { MailServiceContract } from '../mail/interfaces/mail-service.contract.ts';
import { MAIL_SERVICE } from '../mail/mail.module.ts';
import { CreatePasswordResetTokenDto } from '../password-reset-tokens/dto/create-password-reset-token.dto.ts';
import { PasswordResetTokensService } from '../password-reset-tokens/password-reset-tokens.service.ts';
import { UsersService } from '../users/users.service.ts';
import { LoginUserDto } from './dto/login-user.dto.ts';
import { AuthMapper } from './dto/mapper/auth.mapper.ts';
import { RegisterUserDto } from './dto/register-user.dto.ts';
import { ResetPasswordDto } from './dto/reset-password.dto.ts';

@Injectable()
export class AuthService {
  constructor(
    @Inject(MAIL_SERVICE)
    private readonly mailService: MailServiceContract,
    private usersService: UsersService,
    private prtService: PasswordResetTokensService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(data: RegisterUserDto) {
    const user = await this.usersService.findByEmail(data.email);

    if (user)
      throw new ConflictException('A user with that email already exists');

    const hash = await argon2.hash(data.password);

    const registeredUser = await this.usersService.createUser(data.email, hash);

    return AuthMapper.toResponse(registeredUser);
  }

  async loginUser(data: LoginUserDto) {
    const user = await this.usersService.findByEmail(data.email);

    if (!user) throw new UnauthorizedException('Invalid email or password');

    const isPasswordVerified = await argon2.verify(
      user.passwordHash,
      data.password,
    );

    if (!isPasswordVerified)
      throw new UnauthorizedException('Invalid email or password');

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: AuthMapper.toResponse(user),
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) return;

    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const data: CreatePasswordResetTokenDto = {
      userId: user.id,
      tokenHash,
      expiresAt,
    };

    await this.prtService.invalidateAndCreatePasswordResetToken(data);
    await this.mailService.sendPasswordResetEmail(user.email, token);
  }

  async resetPassword(data: ResetPasswordDto) {
    const now = new Date();
    const tokenHash = createHash('sha256').update(data.token).digest('hex');

    const prt = await this.prtService.findPasswordResetTokenByHash(tokenHash);

    if (!prt || now >= prt.expiresAt || prt.usedAt)
      throw new BadRequestException('Invalid or expired token');

    const passwordHash = await argon2.hash(data.newPassword);

    await this.usersService.resetPassword(prt.userId, passwordHash, prt.id);
  }
}

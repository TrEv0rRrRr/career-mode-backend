import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { UsersService } from '../users/users.service.ts';
import { LoginUserDto } from './dto/login-user.dto.ts';
import { AuthMapper } from './dto/mapper/auth.mapper.ts';
import { RegisterUserDto } from './dto/register-user.dto.ts';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(data: RegisterUserDto) {
    const user = await this.usersService.findUserByEmail(data.email);

    if (user)
      throw new ConflictException('A user with that email already exists');

    const hash = await argon2.hash(data.password);

    const registeredUser = await this.usersService.createUser(data.email, hash);

    return AuthMapper.toResponse(registeredUser);
  }

  async loginUser(data: LoginUserDto) {
    const user = await this.usersService.findUserByEmail(data.email);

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
}

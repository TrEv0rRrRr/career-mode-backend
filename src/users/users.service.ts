import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { ChangePasswordDto } from './dto/change-password.dto.ts';
import { InvalidPasswordException } from './exceptions/invalid-password.exception.ts';
import { UserNotFoundException } from './exceptions/user-not-found.exception.ts';
import { UsersRepository } from './users.repository.ts';

@Injectable()
export class UsersService {
  constructor(private repo: UsersRepository) {}

  async findById(userId: number) {
    const user = await this.repo.findById(userId);

    if (!user) throw new UserNotFoundException();

    return user;
  }

  async findByEmail(email: string) {
    const user = await this.repo.findByEmail(email);

    if (!user) throw new UserNotFoundException();

    return user;
  }

  async changePassword(userId: number, data: ChangePasswordDto) {
    const user = await this.findById(userId);

    const isValid = await argon2.verify(
      user.passwordHash,
      data.currentPassword,
    );

    if (!isValid) throw new InvalidPasswordException();

    const passwordHash = await argon2.hash(data.newPassword);

    await this.repo.changePassword(user.email, passwordHash);
  }

  async resetPassword(
    userId: number,
    passwordHash: string,
    passwordResetTokenId: number,
  ) {
    return this.repo.resetPassword(userId, passwordHash, passwordResetTokenId);
  }

  // ! Dev only

  async createUser(email: string, passwordHash: string) {
    return this.repo.createUser(email, passwordHash);
  }
}

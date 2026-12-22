import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.ts';
import { UsersRepositoryContract } from './interfaces/users.repository.contract.ts';

@Injectable()
export class UsersRepository implements UsersRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findById(userId: number) {
    return this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  changePassword(email: string, passwordHash: string) {
    return this.prisma.user.update({
      where: { email },
      data: { passwordHash },
    });
  }

  async resetPassword(
    userId: number,
    passwordHash: string,
    passwordResetTokenId: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      const result = await tx.passwordResetToken.updateMany({
        where: {
          id: passwordResetTokenId,
          userId,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });

      if (result.count !== 1)
        throw new BadRequestException('Invalid or expired token');

      await tx.passwordResetToken.updateMany({
        where: {
          userId,
          usedAt: null,
        },
        data: { usedAt: new Date() },
      });
    });
  }

  // ! Dev only

  createUser(email: string, passwordHash: string) {
    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
      },
    });
  }
}

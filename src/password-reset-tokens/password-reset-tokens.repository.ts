import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreatePasswordResetTokenDto } from './dto/create-password-reset-token.dto.ts';
import { PasswordResetTokensRepositoryContract } from './interfaces/password-reset-tokens.repository.contract.ts';

@Injectable()
export class PasswordResetTokensRepository implements PasswordResetTokensRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findPasswordResetTokenByHash(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({
      where: {
        tokenHash,
      },
    });
  }

  usePasswordResetToken(id: number) {
    const now: Date = new Date();
    return this.prisma.passwordResetToken.updateMany({
      where: {
        id,
        usedAt: null,
        expiresAt: {
          gt: now,
        },
      },
      data: {
        usedAt: now,
      },
    });
  }

  async invalidateAndCreatePasswordResetToken(
    data: CreatePasswordResetTokenDto,
  ) {
    const now: Date = new Date();

    return this.prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: {
          userId: data.userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      });

      return tx.passwordResetToken.create({
        data,
      });
    });
  }
}

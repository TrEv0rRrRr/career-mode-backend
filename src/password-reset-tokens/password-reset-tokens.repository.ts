import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreatePasswordResetTokenDto } from './dto/create-password-reset-token.dto.ts';
import { PasswordResetTokensRepositoryContract } from './interfaces/password-reset-tokens.repository.contract.ts';

@Injectable()
export class PasswordResetTokensRepository implements PasswordResetTokensRepositoryContract {
  constructor(
    private prisma: PrismaService,
    private now: Date = new Date(),
  ) {}

  createPasswordResetToken(data: CreatePasswordResetTokenDto) {
    return this.prisma.passwordResetToken.create({
      data,
    });
  }

  usePasswordResetToken(id: number) {
    return this.prisma.passwordResetToken.updateMany({
      where: {
        id,
        usedAt: null,
        expiresAt: {
          gt: this.now,
        },
      },
      data: {
        usedAt: this.now,
      },
    });
  }

  findPasswordResetTokenByHash(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({
      where: {
        tokenHash,
      },
    });
  }

  invalidatePasswordResetTokens(userId: number) {
    return this.prisma.passwordResetToken.updateMany({
      where: {
        userId,
        usedAt: null,
      },
      data: {
        usedAt: this.now,
      },
    });
  }
}

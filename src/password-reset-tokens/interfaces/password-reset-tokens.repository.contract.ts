import { PasswordResetToken } from '@prisma/client';
import { CreatePasswordResetTokenDto } from '../dto/create-password-reset-token.dto.ts';

export interface PasswordResetTokensRepositoryContract {
  createPasswordResetToken(data: CreatePasswordResetTokenDto): Promise<unknown>;

  usePasswordResetToken(id: number): Promise<unknown>;

  findPasswordResetTokenByHash(
    tokenHash: string,
  ): Promise<PasswordResetToken | null>;

  invalidatePasswordResetTokens(userId: number): Promise<unknown>;
}

import { PasswordResetToken } from '@prisma/client';
import { CreatePasswordResetTokenDto } from '../dto/create-password-reset-token.dto.ts';

export interface PasswordResetTokensRepositoryContract {
  findPasswordResetTokenByHash(
    tokenHash: string,
  ): Promise<PasswordResetToken | null>;

  usePasswordResetToken(id: number): Promise<unknown>;

  invalidateAndCreatePasswordResetToken(
    data: CreatePasswordResetTokenDto,
  ): Promise<PasswordResetToken>;
}

import { Injectable } from '@nestjs/common';
import { CreatePasswordResetTokenDto } from './dto/create-password-reset-token.dto.ts';
import { PasswordResetTokensRepository } from './password-reset-tokens.repository.ts';

@Injectable()
export class PasswordResetTokensService {
  constructor(private repo: PasswordResetTokensRepository) {}

  async findPasswordResetTokenByHash(tokenHash: string) {
    return this.repo.findPasswordResetTokenByHash(tokenHash);
  }

  async createPasswordResetToken(data: CreatePasswordResetTokenDto) {
    return this.repo.createPasswordResetToken(data);
  }

  async usePasswordResetToken(id: number) {
    return this.repo.usePasswordResetToken(id);
  }

  async invalidatePasswordResetTokens(userId: number) {
    return this.repo.invalidatePasswordResetTokens(userId);
  }
}

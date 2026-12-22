import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.ts';
import { PasswordResetTokensRepository } from './password-reset-tokens.repository.ts';
import { PasswordResetTokensService } from './password-reset-tokens.service.ts';

@Module({
  imports: [PrismaModule],
  providers: [PasswordResetTokensService, PasswordResetTokensRepository],
  exports: [PasswordResetTokensService],
})
export class PasswordResetTokensModule {}

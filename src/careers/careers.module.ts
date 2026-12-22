import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.ts';
import { ClubsModule } from '../clubs/clubs.module.ts';
import { PrismaModule } from '../prisma/prisma.module.ts';
import { CareerAccessModule } from './career-access.module.ts';
import { CareersController } from './careers.controller.ts';
import { CareersService } from './careers.service.ts';

@Module({
  imports: [PrismaModule, CareerAccessModule, ClubsModule, AuthModule],
  controllers: [CareersController],
  providers: [CareersService],
  exports: [CareersService],
})
export class CareersModule {}

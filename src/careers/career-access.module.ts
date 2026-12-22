import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.ts';
import { CareersRepository } from './careers.repository.ts';
import { CareerAccessService } from './career-access.service.ts';

@Module({
  imports: [PrismaModule],
  providers: [CareersRepository, CareerAccessService],
  exports: [CareersRepository, CareerAccessService],
})
export class CareerAccessModule {}

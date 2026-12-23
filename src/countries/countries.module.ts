import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.ts';
import { CountriesController } from './countries.controller.ts';
import { CountriesRepository } from './countries.repository.ts';
import { CountriesService } from './countries.service.ts';

@Module({
  imports: [PrismaModule],
  controllers: [CountriesController],
  providers: [CountriesService, CountriesRepository],
  exports: [CountriesService],
})
export class CountriesModule {}

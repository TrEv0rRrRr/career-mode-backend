import { Module } from '@nestjs/common';
import { CareerAccessModule } from '../careers/career-access.module.ts';
import { ManagersModule } from '../managers/managers.module.ts';
import { PlayersModule } from '../players/players.module.ts';
import { PrismaModule } from '../prisma/prisma.module.ts';
import { NationalTeamsController } from './national-teams.controller.ts';
import { NationalTeamsRepository } from './national-teams.repository.ts';
import { NationalTeamsService } from './national-teams.service.ts';

@Module({
  imports: [PrismaModule, PlayersModule, ManagersModule, CareerAccessModule],
  controllers: [NationalTeamsController],
  providers: [NationalTeamsService, NationalTeamsRepository],
  exports: [NationalTeamsService],
})
export class NationalTeamsModule {}

import { Module } from '@nestjs/common';
import { ClubsModule } from '../clubs/clubs.module.ts';
import { CompetitionsModule } from '../competitions/competitions.module.ts';
import { CountriesModule } from '../countries/countries.module.ts';
import { ManagersModule } from '../managers/managers.module.ts';
import { NationalTeamsModule } from '../national-teams/national-teams.module.ts';
import { PlayersModule } from '../players/players.module.ts';
import { PrismaModule } from '../prisma/prisma.module.ts';
import { StadiumsModule } from '../stadiums/stadiums.module.ts';
import { StorageService } from './external-services/storage.service.ts';
import { ImagesController } from './images.controller.ts';
import { ImagesRepository } from './images.repository.ts';
import { ImagesService } from './images.service.ts';

@Module({
  imports: [
    PrismaModule,
    PlayersModule,
    ClubsModule,
    NationalTeamsModule,
    CompetitionsModule,
    ManagersModule,
    StadiumsModule,
    CountriesModule,
  ],
  controllers: [ImagesController],
  providers: [ImagesService, ImagesRepository, StorageService],
  exports: [ImagesService],
})
export class ImagesModule {}

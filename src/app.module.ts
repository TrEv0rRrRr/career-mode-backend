import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.ts';
import { CareersModule } from './careers/careers.module.ts';
import { ClubsModule } from './clubs/clubs.module.ts';
import { CompetitionsModule } from './competitions/competitions.module.ts';
import { CountriesModule } from './countries/countries.module.ts';
import { ImagesModule } from './images/images.module.ts';
import { KnockoutRoundModule } from './knockout-round/knockout-round.module.ts';
import { MailModule } from './mail/mail.module.ts';
import { ManagersModule } from './managers/managers.module.ts';
import { MatchesModule } from './matches/matches.module.ts';
import { NationalTeamsModule } from './national-teams/national-teams.module.ts';
import { PasswordResetTokensModule } from './password-reset-tokens/password-reset-tokens.module.ts';
import { PlayersModule } from './players/players.module.ts';
import { PositionsModule } from './positions/positions.module.ts';
import { PrismaModule } from './prisma/prisma.module.ts';
import { SeasonsModule } from './seasons/seasons.module.ts';
import { StadiumsModule } from './stadiums/stadiums.module.ts';
import { TransfersModule } from './transfers/transfers.module.ts';
import { UsersModule } from './users/users.module.ts';

@Module({
  imports: [
    PrismaModule,
    CompetitionsModule,
    PlayersModule,
    ManagersModule,
    StadiumsModule,
    ClubsModule,
    CareersModule,
    SeasonsModule,
    PositionsModule,
    TransfersModule,
    MatchesModule,
    KnockoutRoundModule,
    NationalTeamsModule,
    ImagesModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    AuthModule,
    UsersModule,
    PasswordResetTokensModule,
    MailModule,
    CountriesModule,
  ],
})
export class AppModule {}

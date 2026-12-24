import {
  ClubSeasonStats,
  Confederation,
  Manager,
  ManagerClub,
  Player,
  PlayerClub,
  PlayerSeasonStats,
  Season,
} from '@prisma/client';
import { ManagerSummary } from '../../../managers/dto/response/manager-response.dto.ts';

export type PlayerType = {
  id: number;
  name: string;
  overall: number;
  countryId: number;
};

export type ClubSeasonStatsType = ClubSeasonStats & {
  season: Season;
};

export type ClubPlayerSquadType = PlayerSeasonStats & {
  player: Player;
};

export type PlayerClubType = PlayerClub & {
  player: Player;
};

export type ManagerClubType = ManagerClub & {
  manager: Manager;
};

export class ClubResponseDto {
  id!: number;
  name!: string;
  countryId!: number;
  confederation!: Confederation;
  stadium!: string;
  league!: string;
  primaryColor!: string;
  secondaryColor!: string;
}

export type ClubSummary = Omit<
  ClubResponseDto,
  'stadium' | 'league' | 'primaryColor' | 'secondaryColor'
>;

export class ClubPlayersResponseDto {
  id!: number;
  jerseyNumber!: number;
  startDate!: Date;
  endDate!: Date | null;
  player!: Player;
}

export class ClubSquadStatsResponseDto {
  matches!: number;
  goals!: number;
  assists!: number;
  yellowCards!: number;
  readCards!: number;
  rating!: number;
  player!: PlayerType;
}

export class ClubSeasonStatsResponseDto {
  played!: number;
  wins!: number;
  draws!: number;
  losses!: number;
  gf!: number;
  ga!: number;
  gd!: number;
  season!: string;
}

export class CurrentManagerClubResponseDto {
  id!: number;
  clubId!: number;
  startDate!: Date;
  endDate!: Date | null;
  manager!: ManagerSummary;
}

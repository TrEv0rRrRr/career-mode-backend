import { Confederation, Player } from '@prisma/client';
import { ManagerResponseDto } from '../../../managers/dto/response/manager-response.dto.ts';
import { PlayerResponseDto } from '../../../players/dto/response/player-response.dto.ts';
import { StadiumSummary } from '../../../stadiums/dto/response/stadiums.response.ts';

type PlayerType = Pick<
  PlayerResponseDto,
  'id' | 'name' | 'overall' | 'countryId'
>;

export class ClubResponseDto {
  id!: number;
  name!: string;
  countryId!: number;
  shortName!: string;
  initialLeagueId!: number;
  confederation!: Confederation;
  stadium!: StadiumSummary;
  primaryColor!: string;
  secondaryColor!: string;
  foundationDate!: Date;
}

export type ClubSummary = Omit<
  ClubResponseDto,
  | 'foundationDate'
  | 'stadium'
  | 'initialLeagueId'
  | 'primaryColor'
  | 'secondaryColor'
  | 'shortName'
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
  manager!: ManagerResponseDto;
}

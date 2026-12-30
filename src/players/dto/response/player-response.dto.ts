import { PreferredFoot } from '@prisma/client';
import { ClubSummary } from '../../../clubs/dto/response/club-response.dto.ts';
import { NationalTeamSummary } from '../../../national-teams/dto/response/national-team-response.dto.ts';

export class PlayerResponseDto {
  id!: number;
  name!: string;
  countryId!: number;
  birthDate!: Date;
  preferredFoot!: PreferredFoot;
  overall!: number;
  height!: number;
  weight!: number;
  potential!: number;
}

export class PlayerPositionsResponseDto {
  code!: string;
  name!: string;
  isPrimary!: boolean;
}

export class PlayerSeasonStatsResponseDto {
  matches!: number;
  goals!: number;
  assists!: number;
  yellowCards!: number;
  redCards!: number;
  rating!: number;
  season!: string;
}

export class PlayerClubSeasonStatsResponseDto extends PlayerSeasonStatsResponseDto {
  club!: ClubSummary;
}

class PlayerTeamResponse {
  jerseyNumber!: number;
  startDate!: Date;
  endDate!: Date | null;
}

export class PlayerClubsResponseDto extends PlayerTeamResponse {
  club!: ClubSummary;
}

export class PlayerNationalTeamResponseDto extends PlayerTeamResponse {
  id!: number;
  nationalTeam!: NationalTeamSummary;
}

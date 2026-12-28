import { Confederation, Player } from '@prisma/client';
import { ManagerSummary } from '../../../managers/dto/response/manager-response.dto.ts';
import { StadiumSummary } from '../../../stadiums/dto/response/stadiums.response.ts';

export class NationalTeamResponseDto {
  id!: number;
  name!: string;
  confederation!: Confederation;
  countryId!: number;
  stadium!: StadiumSummary;
}

export type NationalTeamSummary = Omit<NationalTeamResponseDto, 'stadium'>;

export class CurrentCallUpPlayersResponseDto {
  jerseyNumber!: number;
  startDate!: Date;
  player!: Player;
}

export class CurrentNationalTeamManagerResponseDto {
  id!: number;
  nationalTeamId!: number;
  startDate!: Date;
  endDate!: Date | null;
  manager!: ManagerSummary;
}

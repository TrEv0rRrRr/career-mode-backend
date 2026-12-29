import { Confederation, Player } from '@prisma/client';
import { ManagerResponseDto } from '../../../managers/dto/response/manager-response.dto.ts';
import { StadiumSummary } from '../../../stadiums/dto/response/stadiums.response.ts';

export class NationalTeamResponseDto {
  id!: number;
  name!: string;
  shortName!: string;
  primaryColor!: string;
  secondaryColor!: string;
  confederation!: Confederation;
  countryId!: number;
  foundationDate!: Date;
  stadium!: StadiumSummary;
}

export type NationalTeamSummary = Omit<
  NationalTeamResponseDto,
  'stadium' | 'foundationDate' | 'shortName' | 'primaryColor' | 'secondaryColor'
>;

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
  manager!: ManagerResponseDto;
}

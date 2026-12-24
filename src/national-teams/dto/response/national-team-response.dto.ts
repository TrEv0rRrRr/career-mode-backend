import {
  Confederation,
  Manager,
  ManagerNationalTeam,
  Player,
  PlayerNationalTeam,
} from '@prisma/client';
import { ManagerSummary } from '../../../managers/dto/response/manager-response.dto.ts';

export type PlayerNationalTeamType = PlayerNationalTeam & {
  player: Player;
};

export type NationalTeamManagerType = ManagerNationalTeam & {
  manager: Manager;
};

export class NationalTeamResponseDto {
  id!: number;
  name!: string;
  confederation!: Confederation;
  stadium!: string;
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

import { Confederation, Player, PreferredFoot } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/wasm-compiler-edge';
import { ManagerSummary } from '../../../managers/dto/response/manager-response.dto.ts';
import { NationalTeamWithRelations } from '../../national-teams.repository.ts';

export type PlayerNationalTeam = {
  player: {
    id: number;
    name: string;
    birthDate: Date;
    nationality: string;
    face: string | null;
    preferredFoot: PreferredFoot;
    overall: number;
    height: Decimal;
    weight: number;
    potential: number;
  };
} & {
  id: number;
  playerId: number;
  nationalTeamId: number;
  jerseyNumber: number;
  startDate: Date;
  endDate: Date | null;
};

export type NationalTeamManagerType = {
  manager: {
    id: number;
    name: string;
    birthDate: Date;
    nationality: string;
    face: string | null;
  };
} & {
  id: number;
  managerId: number;
  nationalTeamId: number;
  startDate: Date;
  endDate: Date | null;
};

export type NationalTeamWithoutManager = Omit<
  NationalTeamWithRelations,
  'managerNationalTeams'
>;

export class NationalTeamResponseDto {
  id!: number;
  name!: string;
  logo!: string | null;
  confederation!: Confederation;
  stadium!: string;
}

export type NationalTeamSummary = Omit<
  NationalTeamResponseDto,
  'manager' | 'stadium'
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
  manager!: ManagerSummary;
}

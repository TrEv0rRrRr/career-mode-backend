import {
  Club,
  ManagerClub,
  ManagerNationalTeam,
  NationalTeam,
} from '@prisma/client';
import { ClubSummary } from '../../../clubs/dto/response/club-response.dto.ts';
import { NationalTeamSummary } from '../../../national-teams/dto/response/national-team-response.dto.ts';

export type ManagerClubType = ManagerClub & {
  club: Club;
};

export type ManagerNationalTeamType = ManagerNationalTeam & {
  nationalTeam: NationalTeam;
};

export class ManagerResponseDto {
  id!: number;
  name!: string;
  countryId!: number;
  birthDate!: Date;
}

export type ManagerSummary = Omit<ManagerResponseDto, 'birthDate'>;

class ManagerTeam {
  id!: number;
  startDate!: Date;
  endDate!: Date | null;
}

export class ManagerClubResponseDto extends ManagerTeam {
  club!: Omit<ClubSummary, 'confederation'>;
}

export class ManagerNationalTeamResponseDto extends ManagerTeam {
  nationalTeam!: Omit<NationalTeamSummary, 'confederation'>;
}

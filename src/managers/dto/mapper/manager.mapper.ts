import { Manager } from '@prisma/client';
import {
  ManagerClubResponseDto,
  ManagerClubType,
  ManagerNationalTeamResponseDto,
  ManagerNationalTeamType,
  ManagerResponseDto,
} from '../response/manager-response.dto.ts';

export type NotFoundDto = {
  message: string;
  notFound: true;
};

export class ManagerMapper {
  static toResponse(m: Manager): ManagerResponseDto {
    return {
      id: m.id,
      name: m.name,
      face: m.face,
      nationality: m.nationality,
      birthDate: m.birthDate,
    };
  }

  static mapClubs(
    mc: ManagerClubType | null,
  ): ManagerClubResponseDto | NotFoundDto {
    if (!mc)
      return {
        message: 'This manager is not currently managing any team',
        notFound: true,
      };
    return {
      id: mc.id,
      startDate: mc.startDate,
      endDate: mc.endDate,
      club: {
        id: mc.clubId,
        name: mc.club.name,
        logo: mc.club.logo,
        country: mc.club.country,
      },
    };
  }

  static mapNationalTeams(
    mnt: ManagerNationalTeamType | null,
  ): ManagerNationalTeamResponseDto | NotFoundDto {
    if (!mnt)
      return {
        message: 'This manager is not currently managing any nt',
        notFound: true,
      };
    return {
      id: mnt.id,
      startDate: mnt.startDate,
      endDate: mnt.endDate,
      nationalTeam: {
        id: mnt.nationalTeamId,
        name: mnt.nationalTeam.name,
        logo: mnt.nationalTeam.logo,
      },
    };
  }
}

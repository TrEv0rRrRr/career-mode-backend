import { Manager, Prisma } from '@prisma/client';

import {
  ManagerClubResponseDto,
  ManagerNationalTeamResponseDto,
  ManagerResponseDto,
} from '../response/manager-response.dto.ts';

type NotFoundDto = {
  message: string;
  notFound: true;
};

type ManagerClubType = Prisma.CareerManagerClubGetPayload<{
  include: { club: true };
}>;

type ManagerNationalTeamType = Prisma.CareerManagerNationalTeamGetPayload<{
  include: { nationalTeam: true };
}>;

export class ManagerMapper {
  static toResponse(m: Manager): ManagerResponseDto {
    return {
      id: m.id,
      name: m.name,
      countryId: m.countryId,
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
        countryId: mc.club.countryId,
        confederation: mc.club.confederation,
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
        countryId: mnt.nationalTeam.countryId,
        confederation: mnt.nationalTeam.confederation,
      },
    };
  }
}

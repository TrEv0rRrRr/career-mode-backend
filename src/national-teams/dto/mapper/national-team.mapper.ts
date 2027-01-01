import { Prisma } from '@prisma/client';
import { NationalTeamWithRelations } from '../../national-teams.repository.ts';
import {
  CurrentCallUpPlayersResponseDto,
  CurrentNationalTeamManagerResponseDto,
  NationalTeamResponseDto,
} from '../response/national-team-response.dto.ts';

type NationalTeamPlayerType = Prisma.PlayerNationalTeamGetPayload<{
  include: {
    player: true;
  };
}>;

type NationalTeamManagerType = Prisma.CareerManagerNationalTeamGetPayload<{
  include: {
    manager: true;
    careerManager: true;
  };
}>;

export class NationalTeamMapper {
  static toResponse(nt: NationalTeamWithRelations): NationalTeamResponseDto {
    return {
      id: nt.id,
      name: nt.name,
      countryId: nt.countryId,
      confederation: nt.confederation,
      shortName: nt.shortName,
      foundationDate: nt.foundationDate,
      primaryColor: nt.primaryColor,
      secondaryColor: nt.secondaryColor,
      stadium: {
        id: nt.stadiumId,
        name: nt.stadium.name,
        countryId: nt.stadium.countryId,
        capacity: nt.stadium.capacity,
      },
    };
  }

  static calledUpPlayersToResponse(
    pnt: NationalTeamPlayerType,
  ): CurrentCallUpPlayersResponseDto {
    return {
      jerseyNumber: pnt.jerseyNumber,
      startDate: pnt.startDate,
      player: pnt.player,
    };
  }

  static mapManagers(
    mnt: NationalTeamManagerType,
  ): CurrentNationalTeamManagerResponseDto {
    const manager = mnt.careerManager ?? mnt.manager;

    if (!manager) {
      throw new Error('Manager assignment has no associated manager');
    }

    return {
      id: mnt.id,
      nationalTeamId: mnt.nationalTeamId,
      startDate: mnt.startDate,
      endDate: mnt.endDate,
      manager: {
        id: manager.id,
        name: manager.name,
        countryId: manager.countryId,
        birthDate: manager.birthDate,
      },
    };
  }
}

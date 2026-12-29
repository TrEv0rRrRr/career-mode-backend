import {
  Manager,
  ManagerNationalTeam,
  Player,
  PlayerNationalTeam,
} from '@prisma/client';
import { NationalTeamWithRelations } from '../../national-teams.repository.ts';
import {
  CurrentCallUpPlayersResponseDto,
  CurrentNationalTeamManagerResponseDto,
  NationalTeamResponseDto,
} from '../response/national-team-response.dto.ts';

type NationalTeamPlayerType = PlayerNationalTeam & {
  player: Player;
};

type NationalTeamManagerType = ManagerNationalTeam & {
  manager: Manager;
};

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
    return {
      id: mnt.id,
      nationalTeamId: mnt.nationalTeamId,
      startDate: mnt.startDate,
      endDate: mnt.endDate,
      manager: {
        id: mnt.managerId,
        name: mnt.manager.name,
        countryId: mnt.manager.countryId,
        birthDate: mnt.manager.birthDate,
      },
    };
  }
}

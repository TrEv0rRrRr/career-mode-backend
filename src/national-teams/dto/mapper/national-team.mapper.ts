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
      stadium: {
        id: nt.stadiumId,
        name: nt.stadium.name,
        countryId: nt.stadium.countryId,
        capacity: nt.stadium.capacity,
      },
      confederation: nt.confederation,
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
      },
    };
  }
}

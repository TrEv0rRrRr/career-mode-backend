import { NationalTeamWithRelations } from '../../national-teams.repository.ts';
import {
  CurrentCallUpPlayersResponseDto,
  CurrentNationalTeamManagerResponseDto,
  NationalTeamManagerType,
  NationalTeamResponseDto,
  NationalTeamWithoutManager,
  PlayerNationalTeam,
} from '../response/national-team-response.dto.ts';

export class NationalTeamMapper {
  static toResponse(nt: NationalTeamWithRelations): NationalTeamResponseDto {
    return {
      id: nt.id,
      name: nt.name,
      logo: nt.logo,
      stadium: nt.stadium.name,
      confederation: nt.confederation,
    };
  }

  static toResponseWithoutManager(
    nt: NationalTeamWithoutManager,
  ): NationalTeamResponseDto {
    return {
      id: nt.id,
      name: nt.name,
      logo: nt.logo,
      stadium: nt.stadium.name,
      confederation: nt.confederation,
    };
  }

  static calledUpPlayersToResponse(
    pnt: PlayerNationalTeam,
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
        face: mnt.manager.face,
        nationality: mnt.manager.nationality,
      },
    };
  }
}

import {
  CareerManager,
  CareerManagerNationalTeam,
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

type NationalTeamManagerType = CareerManagerNationalTeam & {
  careerManager: CareerManager;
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
        id: mnt.careerManager.id,
        name: mnt.careerManager.name,
        countryId: mnt.careerManager.countryId,
        birthDate: mnt.careerManager.birthDate,
      },
    };
  }
}

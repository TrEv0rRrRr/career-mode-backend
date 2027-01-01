import { Prisma } from '@prisma/client';
import { ClubWithRelations } from '../../clubs.repository.ts';
import {
  ClubPlayersResponseDto,
  ClubResponseDto,
  ClubSeasonStatsResponseDto,
  ClubSquadStatsResponseDto,
  CurrentManagerClubResponseDto,
} from '../response/club-response.dto.ts';

type ClubSeasonStatsType = Prisma.ClubSeasonStatsGetPayload<{
  include: { season: true };
}>;

type ClubPlayerSquadType = Prisma.PlayerSeasonStatsGetPayload<{
  include: {
    player: true;
  };
}>;

type ClubPlayerType = Prisma.PlayerClubGetPayload<{
  include: {
    player: true;
  };
}>;

type ManagerClubType = Prisma.CareerManagerClubGetPayload<{
  include: {
    manager: true;
    careerManager: true;
  };
}>;

export class ClubMapper {
  static toResponse(club: ClubWithRelations): ClubResponseDto {
    return {
      id: club.id,
      name: club.name,
      countryId: club.countryId,
      initialLeagueId: club.leagueId,
      confederation: club.confederation,
      foundationDate: club.foundationDate,
      primaryColor: club.primaryColor,
      secondaryColor: club.secondaryColor,
      shortName: club.shortName,
      stadium: {
        id: club.stadiumId,
        name: club.stadium.name,
        countryId: club.stadium.countryId,
        capacity: club.stadium.capacity,
      },
    };
  }

  static clubPlayerToResponse(pt: ClubPlayerType): ClubPlayersResponseDto {
    return {
      id: pt.id,
      jerseyNumber: pt.jerseyNumber,
      startDate: pt.startDate,
      endDate: pt.endDate,
      player: pt.player,
    };
  }

  static clubSquadStatsToResponse(
    ts: ClubPlayerSquadType,
  ): ClubSquadStatsResponseDto {
    return {
      matches: ts.matches,
      goals: ts.goals,
      assists: ts.assists,
      yellowCards: ts.yellowCards,
      readCards: ts.redCards,
      rating: Number(ts.rating),
      player: {
        id: ts.playerId,
        name: ts.player.name,
        overall: ts.player.overall,
        countryId: ts.player.countryId,
      },
    };
  }

  static clubSeasonStatsToResponse(
    tss: ClubSeasonStatsType,
  ): ClubSeasonStatsResponseDto {
    return {
      season: tss.season.code,
      played: tss.played,
      wins: tss.wins,
      draws: tss.draws,
      losses: tss.losses,
      gf: tss.gf,
      ga: tss.ga,
      gd: tss.gd,
    };
  }

  static mapManagers(mt: ManagerClubType): CurrentManagerClubResponseDto {
    const manager = mt.careerManager ?? mt.manager;

    if (!manager) {
      throw new Error('Manager assignment has no associated manager');
    }

    return {
      id: mt.id,
      clubId: mt.clubId,
      startDate: mt.startDate,
      endDate: mt.endDate,

      manager: {
        id: manager.id,
        name: manager.name,
        countryId: manager.countryId,
        birthDate: manager.birthDate,
      },
    };
  }
}

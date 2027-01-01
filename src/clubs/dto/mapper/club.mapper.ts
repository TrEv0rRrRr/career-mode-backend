import {
  CareerManager,
  CareerManagerClub,
  ClubSeasonStats,
  Player,
  PlayerClub,
  PlayerSeasonStats,
  Season,
} from '@prisma/client';
import { ClubWithRelations } from '../../clubs.repository.ts';
import {
  ClubPlayersResponseDto,
  ClubResponseDto,
  ClubSeasonStatsResponseDto,
  ClubSquadStatsResponseDto,
  CurrentManagerClubResponseDto,
} from '../response/club-response.dto.ts';

type ClubSeasonStatsType = ClubSeasonStats & {
  season: Season;
};

type ClubPlayerSquadType = PlayerSeasonStats & {
  player: Player;
};

type ClubPlayerType = PlayerClub & {
  player: Player;
};

type ManagerClubType = CareerManagerClub & {
  careerManager: CareerManager;
};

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
    return {
      id: mt.id,
      clubId: mt.clubId,
      startDate: mt.startDate,
      endDate: mt.endDate,
      manager: {
        id: mt.careerManager.id,
        name: mt.careerManager.name,
        countryId: mt.careerManager.countryId,
        birthDate: mt.careerManager.birthDate,
      },
    };
  }
}

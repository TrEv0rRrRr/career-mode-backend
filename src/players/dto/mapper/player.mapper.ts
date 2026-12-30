import {
  Club,
  NationalTeam,
  Player,
  PlayerClub,
  PlayerNationalTeam,
  PlayerPosition,
  PlayerSeasonStats,
  Position,
  Season,
} from '@prisma/client';
import {
  PlayerClubSeasonStatsResponseDto,
  PlayerClubsResponseDto,
  PlayerNationalTeamResponseDto,
  PlayerPositionsResponseDto,
  PlayerResponseDto,
  PlayerSeasonStatsResponseDto,
} from '../response/player-response.dto.ts';

type PlayerPositionsType = PlayerPosition & {
  position: Position;
};

type PlayerClubType = PlayerClub & {
  club: Club;
};

type PlayerSeasonStatsType = PlayerSeasonStats & {
  season: Season;
};

type PlayerClubSeasonStatsType = PlayerSeasonStats & {
  club: Club;
  season: Season;
};

type PlayerNationalTeamType = PlayerNationalTeam & {
  nationalTeam: NationalTeam;
};

export class PlayerMapper {
  static toResponse(player: Player): PlayerResponseDto {
    return {
      id: player.id,
      name: player.name,
      countryId: player.countryId,
      birthDate: player.birthDate,
      preferredFoot: player.preferredFoot,
      overall: player.overall,
      weight: player.weight,
      height: Number(player.height),
      potential: player.potential,
    };
  }

  static positionsToResponse(
    pp: PlayerPositionsType,
  ): PlayerPositionsResponseDto {
    return {
      name: pp.position.name,
      code: pp.position.code,
      isPrimary: pp.isPrimary,
    };
  }

  static clubsToResponse(pt: PlayerClubType): PlayerClubsResponseDto {
    return {
      jerseyNumber: pt.jerseyNumber,
      startDate: pt.startDate,
      endDate: pt.endDate,
      club: {
        id: pt.clubId,
        name: pt.club.name,
        countryId: pt.club.countryId,
        confederation: pt.club.confederation,
      },
    };
  }

  static seasonStatsToResponse(
    pss: PlayerSeasonStatsType,
  ): PlayerSeasonStatsResponseDto {
    return {
      matches: pss.matches,
      goals: pss.goals,
      assists: pss.assists,
      yellowCards: pss.yellowCards,
      redCards: pss.redCards,
      rating: Number(pss.rating),
      season: pss.season.code,
    };
  }

  static clubSeasonStatsToResponse(
    ptss: PlayerClubSeasonStatsType,
  ): PlayerClubSeasonStatsResponseDto {
    return {
      matches: ptss.matches,
      goals: ptss.goals,
      assists: ptss.assists,
      yellowCards: ptss.yellowCards,
      redCards: ptss.redCards,
      rating: Number(ptss.rating),
      season: ptss.season.code,
      club: {
        id: ptss.clubId,
        name: ptss.club.name,
        countryId: ptss.club.countryId,
        confederation: ptss.club.confederation,
      },
    };
  }

  static nationalTeamsToResponse(
    pnt: PlayerNationalTeamType,
  ): PlayerNationalTeamResponseDto {
    return {
      id: pnt.id,
      jerseyNumber: pnt.jerseyNumber,
      startDate: pnt.startDate,
      endDate: pnt.endDate,
      nationalTeam: {
        id: pnt.nationalTeamId,
        name: pnt.nationalTeam.name,
        confederation: pnt.nationalTeam.confederation,
        countryId: pnt.nationalTeam.countryId,
      },
    };
  }
}

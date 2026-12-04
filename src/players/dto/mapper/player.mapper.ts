import { PlayerWithRelations } from '../../players.repository.ts';
import {
  PlayerClubs,
  PlayerClubSeasonStats,
  PlayerClubSeasonStatsResponseDto,
  PlayerClubsResponseDto,
  PlayerNationalTeam,
  PlayerNationalTeamResponseDto,
  PlayerPositions,
  PlayerPositionsResponseDto,
  PlayerResponseDto,
  PlayerSeasonStats,
  PlayerSeasonStatsResponseDto,
} from '../response/player-response.dto.ts';

export class PlayerMapper {
  static toResponse(player: PlayerWithRelations): PlayerResponseDto {
    const currentClub =
      player.playerClubs.length !== 0
        ? player.playerClubs.filter((pc) => !pc.endDate)[0].club
        : null;

    const currentNationalTeam =
      player.playerNationalTeams.length !== 0
        ? player.playerNationalTeams.filter((pNT) => !pNT.endDate)[0]
            .nationalTeam
        : null;

    return {
      id: player.id,
      name: player.name,
      face: player.face,
      nationality: player.nationality,
      birthDate: player.birthDate,
      preferredFoot: player.preferredFoot,
      overall: player.overall,
      weight: player.weight,
      height: Number(player.height),
      currentClub: currentClub?.name || null,
      currentNationalTeam: currentNationalTeam?.name || null,
    };
  }

  static positionsToResponse(pp: PlayerPositions): PlayerPositionsResponseDto {
    return {
      name: pp.position.name,
      code: pp.position.code,
      isPrimary: pp.isPrimary,
    };
  }

  static clubsToResponse(pt: PlayerClubs): PlayerClubsResponseDto {
    return {
      jerseyNumber: pt.jerseyNumber,
      startDate: pt.startDate,
      endDate: pt.endDate,
      club: {
        id: pt.clubId,
        name: pt.club.name,
        logo: pt.club.logo,
        country: pt.club.country,
        confederation: pt.club.confederation,
      },
    };
  }

  static seasonStatsToResponse(
    pss: PlayerSeasonStats,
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
    ptss: PlayerClubSeasonStats,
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
        logo: ptss.club.logo,
        country: ptss.club.country,
        confederation: ptss.club.confederation,
      },
    };
  }

  static nationalTeamsToResponse(
    pnt: PlayerNationalTeam,
  ): PlayerNationalTeamResponseDto {
    return {
      id: pnt.id,
      jerseyNumber: pnt.jerseyNumber,
      startDate: pnt.startDate,
      endDate: pnt.endDate,
      nationalTeam: {
        id: pnt.nationalTeamId,
        name: pnt.nationalTeam.name,
        logo: pnt.nationalTeam.logo,
        confederation: pnt.nationalTeam.confederation,
      },
    };
  }
}

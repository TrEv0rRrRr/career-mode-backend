import { Prisma } from '@prisma/client';
import { SeasonWithRelations } from '../../seasons.repository.ts';
import {
  ClubSeasonStatsResponse,
  CompetitionEditionsResponse,
  SeasonResponseDto,
  TransfersResponse,
} from '../response/season-response.dto.ts';

type TSS = Prisma.ClubSeasonStatsGetPayload<{
  include: { club: true };
}>;

export class SeasonMapper {
  static toResponse(season: SeasonWithRelations): SeasonResponseDto {
    const transfers: TransfersResponse[] = season.transfers.map((transfer) => ({
      id: transfer.id,
      fee: Number(transfer.fee),
      date: transfer.date,
      type: transfer.type,
      player: {
        id: transfer.playerId,
        name: transfer.player.name,
        countryId: transfer.player.countryId,
      },
      fromClub: {
        id: transfer.fromClubId,
        name: transfer.fromClub?.name,
        countryId: transfer.fromClub?.countryId,
        confederation: transfer.fromClub?.confederation,
      },
      toClub: {
        id: transfer.toClubId,
        name: transfer.toClub?.name,
        countryId: transfer.toClub?.countryId,
        confederation: transfer.toClub?.confederation,
      },
    }));
    const clubSeasonStats: ClubSeasonStatsResponse[] =
      season.clubSeasonStats.map((tss) => ({
        played: tss.played,
        wins: tss.wins,
        draws: tss.draws,
        losses: tss.losses,
        gf: tss.gf,
        ga: tss.ga,
        gd: tss.gd,
        club: {
          id: tss.clubId,
          name: tss.club.name,
          countryId: tss.club.countryId,
          confederation: tss.club.confederation,
        },
      }));
    const competitionEditions: CompetitionEditionsResponse[] =
      season.competitionEditions.map((cE) => ({
        id: cE.id,
        competition: {
          id: cE.competitionId,
          name: cE.competition.name,
          countryId: cE.competition.countryId,
          confederation: cE.competition.confederation,
        },
        winnerClub: {
          id: cE.winnerClubId,
          name: cE.winnerClub?.name,
          countryId: cE.winnerClub?.countryId,
          confederation: cE.winnerClub?.confederation,
        },
        winnerNationalTeam: {
          id: cE.winnerNationalTeamId,
          name: cE.winnerNationalTeam?.name,
          confederation: cE.winnerNationalTeam?.confederation,
          countryId: cE.winnerNationalTeam?.countryId,
        },
      }));

    return {
      id: season.id,
      code: season.code,
      notes: season.notes,
      startDate: season.startDate,
      endDate: season.endDate,
      careerId: season.careerId,
      transfers,
      clubSeasonStats,
      competitionEditions,
    };
  }

  static clubSeasonStatsToResponse(c: TSS): ClubSeasonStatsResponse {
    return {
      played: c.played,
      wins: c.wins,
      draws: c.draws,
      losses: c.losses,
      gf: c.gf,
      ga: c.ga,
      gd: c.gd,
      club: {
        id: c.clubId,
        name: c.club.name,
        countryId: c.club.countryId,
        confederation: c.club.confederation,
      },
    };
  }
}

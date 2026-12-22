import {
  CompetitionFormat,
  CompetitionParticipant,
  Match,
  MatchClubStats,
  MatchFinishType,
  MatchPlayerStats,
  MatchType,
} from '@prisma/client';
import { ChangeMatchStadiumDTO } from '../dto/change-match-stadium.dto.ts';
import { CreateMatchDto } from '../dto/create-match.dto.ts';
import { PlayMatchDto } from '../dto/play-match.dto.ts';
import {
  fairPlayStatsType,
  MatchWithRelations,
  TieWithMatches,
  txType,
} from '../matches.repository.ts';

export interface MatchesRepositoryContract {
  findOne(
    matchId: number,
    careerId: number,
  ): Promise<MatchWithRelations | null>;

  findMatchesByRound(
    competitionEditionId: number,
    matchType: MatchType,
    careerId: number,
  ): Promise<Match[]>;

  findMatchesByTieId(
    tieId: number,
    careerId: number,
  ): Promise<TieWithMatches | null>;

  countByCompetitionEdition(
    competitionEditionId: number,
    careerId: number,
  ): Promise<number>;

  create(
    competitionEditionId: number,
    type: MatchType,
    data: CreateMatchDto,
  ): Promise<unknown>;

  createMany(
    competitionEditionId: number,
    type: MatchType,
    data: CreateMatchDto[],
  ): Promise<unknown>;

  createKnockoutRoundMatches(
    knockoutRoundId: number,
    competitionEditionId: number,
    type: MatchType,
    ties: CreateMatchDto[][],
  ): Promise<unknown>;

  createGroupStageMatches(
    competitionEditionId: number,
    groups: Record<string, number[]>,
    matches: CreateMatchDto[],
  ): Promise<unknown>;

  recalculateLeagueStandings(
    matches: Match[],
    competitionParticipants: CompetitionParticipant[],
    fairPlayStats: fairPlayStatsType,
    competitionEditionId: number,
    tx: txType,
  ): Promise<unknown>;

  recalculateGroupStandings(
    matches: Match[],
    groups: string[],
    competitionParticipants: CompetitionParticipant[],
    competitionEditionId: number,
    fairPlayStats: fairPlayStatsType,
    tx: txType,
  ): Promise<unknown>;

  playMatch(
    matchId: number,
    competitionFormat: CompetitionFormat,
    playerClubsIds: Map<number, number>,
    seasonId: number,
    winnerId: number | null,
    isNationalTeamsMatch: boolean,
    data: PlayMatchDto,
    finishType: MatchFinishType,
    careerId: number,
  ): Promise<unknown>;

  changeStadium(
    matchId: number,
    data: ChangeMatchStadiumDTO,
    careerId: number,
  ): Promise<unknown>;

  // ! Match Player Stats Queries
  findMatchPlayerStats(
    matchId: number,
    playerId: number,
    careerId: number,
  ): Promise<MatchPlayerStats | null>;

  // ! Match Club Stats Queries
  findMatchClubStats(
    matchId: number,
    clubId: number,
    careerId: number,
  ): Promise<MatchClubStats | null>;
}

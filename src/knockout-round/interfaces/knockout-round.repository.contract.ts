import { KnockoutRound } from '@prisma/client';
import { NextKnockoutRoundData } from '../../common/types/NextKnockoutRoundData.ts';
import { CreateKnockoutRoundDto } from '../dto/create-knockout-round.dto.ts';
import { KnockoutRoundType } from '../enums/KnockoutRoundType.ts';
import { KnockoutRoundWithRelations } from '../knockout-round.repository.ts';

export interface KnockoutRoundRepositoryContract {
  findKnockoutRoundById(
    knockoutRoundId: number,
    careerId: number,
  ): Promise<KnockoutRoundWithRelations | null>;

  findKnockoutRoundByTypeAndCompetitionEditionId(
    competitionEditionId: number,
    type: KnockoutRoundType,
    careerId: number,
  ): Promise<KnockoutRound | null>;

  findNonCompletedKnockoutRoundByCompetitionEditionId(
    competitionEditionId: number,
    careerId: number,
  ): Promise<KnockoutRound | null>;

  countKnockoutRoundTies(
    knockoutRoundId: number,
    careerId: number,
  ): Promise<number>;

  completeKnockoutRound(
    knockoutRoundId: number,
    careerId: number,
  ): Promise<unknown>;

  createKnockoutRound(
    data: CreateKnockoutRoundDto,
    type: KnockoutRoundType,
  ): Promise<unknown>;

  resolveRoundAndCreateNextRounds(
    knockoutRoundId: number,
    nextRounds: NextKnockoutRoundData[],
    eliminatedParticipantIds: number[],
    careerId: number,
  ): Promise<unknown>;
}

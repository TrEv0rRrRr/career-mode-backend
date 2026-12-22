import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { CompetitionType, Prisma } from '@prisma/client';
import { CareerAccessService } from '../../careers/career-access.service.ts';
import { ClubsService } from '../../clubs/clubs.service.ts';
import { CompetitionsRepository } from '../competitions.repository.ts';
import { UpdateCompetitionEditionDto } from '../dto/update-competition-edition.dto.ts';
import { CompetitionNotFoundException } from '../exceptions/competition-not-found.exception.ts';
import { CompetitionEditionNotFoundException } from '../exceptions/edition-not-found.exception.ts';
import { ParticipantNotFoundException } from '../exceptions/participant-not-found.exception.ts';
import { SeasonsService } from '../../seasons/seasons.service.ts';

@Injectable()
export class CompetitionEditionQueryService {
  constructor(
    private readonly repo: CompetitionsRepository,
    private readonly clubsService: ClubsService,
    private readonly careerAccessService: CareerAccessService,
    private readonly seasonsService: SeasonsService,
  ) {}

  async findCompetitionById(id: number) {
    const competition = await this.repo.findById(id);

    if (!competition) throw new CompetitionNotFoundException();

    return competition;
  }

  async findCompetitionEditionById(
    editionId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const edition = await this.repo.findEditionById(editionId, careerId);

    if (!edition) throw new CompetitionEditionNotFoundException();

    return edition;
  }

  async findEditionByCompetitionAndSeason(
    careerId: number,
    userId: number,
    competitionId: number,
    seasonId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findCompetitionById(competitionId);
    await this.seasonsService.findSeasonById(seasonId, careerId, userId);

    const edition = await this.repo.findEditionByCompetitionAndSeason(
      competitionId,
      seasonId,
      careerId,
    );

    if (!edition) throw new CompetitionEditionNotFoundException();

    return edition;
  }

  async findCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    const participants =
      await this.repo.findCompetitionParticipants(competitionEditionId);

    return participants.map((participant) => ({
      club: participant.club,
      position: participant.position,
    }));
  }

  async findNationalTeamCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    return this.repo.findNationalTeamCompetitionParticipants(
      competitionEditionId,
    );
  }

  async findAllCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    if (edition.competition.type === CompetitionType.NATIONAL_TEAMS) {
      const participants =
        await this.repo.findNationalTeamCompetitionParticipants(
          competitionEditionId,
        );

      return participants.map((participant) => ({
        nationalTeam: participant.nationalTeam,
        position: participant.position,
      }));
    }

    const participants =
      await this.repo.findCompetitionParticipants(competitionEditionId);

    return participants.map((participant) => ({
      club: participant.club,
      position: participant.position,
    }));
  }

  async findCompetitionParticipant(
    competitionEditionId: number,
    teamId: number,
    careerId: number,
    userId: number,
    message?: string,
  ) {
    await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );
    await this.clubsService.findClubById(teamId);

    const participant = await this.repo.findCompetitionParticipant(
      competitionEditionId,
      teamId,
    );

    if (!participant) {
      throw new ParticipantNotFoundException(message);
    }

    return participant;
  }

  async assignWinnerAndRunnerUp(
    competitionId: number,
    editionId: number,
    data: UpdateCompetitionEditionDto,
    careerId: number,
    userId: number,
  ) {
    const competition = await this.findCompetitionById(competitionId);
    const edition = await this.findCompetitionEditionById(
      editionId,
      careerId,
      userId,
    );

    if (!edition) throw new CompetitionEditionNotFoundException();
    if (edition.competitionId !== competitionId)
      throw new BadRequestException(
        'The competition edition does not belong to this competition.',
      );

    if (competition.type === CompetitionType.NATIONAL_TEAMS) {
      const { winnerNationalTeamId, runnerUpNationalTeamId } = data;
      if (
        typeof winnerNationalTeamId !== 'number' ||
        !Number.isInteger(winnerNationalTeamId) ||
        winnerNationalTeamId < 1 ||
        typeof runnerUpNationalTeamId !== 'number' ||
        !Number.isInteger(runnerUpNationalTeamId) ||
        runnerUpNationalTeamId < 1 ||
        data.winnerClubId !== undefined ||
        data.runnerUpClubId !== undefined
      )
        throw new BadRequestException(
          'Provide the winnerNationalTeamId and runnerUpNationalTeamId for a national teams competition.',
        );
      if (winnerNationalTeamId === runnerUpNationalTeamId)
        throw new ConflictException(
          'The winner and the runner-up national teams must be different',
        );
      const [winner, runnerUp] = await Promise.all([
        this.repo.findNationalTeamCompetitionParticipant(
          editionId,
          winnerNationalTeamId,
        ),
        this.repo.findNationalTeamCompetitionParticipant(
          editionId,
          runnerUpNationalTeamId,
        ),
      ]);
      if (!winner || !runnerUp)
        throw new BadRequestException(
          "You can't assign a national team that is not participating in the given competition",
        );
      return this.repo.assignWinnerAndRunnerUp(editionId, careerId, {
        winnerNationalTeamId,
        runnerUpNationalTeamId,
        winnerClubId: null,
        runnerUpClubId: null,
      } satisfies Prisma.CompetitionEditionUncheckedUpdateInput);
    }

    const { winnerClubId, runnerUpClubId } = data;
    if (
      typeof winnerClubId !== 'number' ||
      !Number.isInteger(winnerClubId) ||
      winnerClubId < 1 ||
      typeof runnerUpClubId !== 'number' ||
      !Number.isInteger(runnerUpClubId) ||
      runnerUpClubId < 1 ||
      data.winnerNationalTeamId !== undefined ||
      data.runnerUpNationalTeamId !== undefined
    )
      throw new BadRequestException(
        'Provide the winnerClubId and runnerUpClubId for a club competition.',
      );
    await Promise.all([
      this.clubsService.findClubById(winnerClubId),
      this.clubsService.findClubById(runnerUpClubId),
    ]);
    if (winnerClubId === runnerUpClubId)
      throw new ConflictException(
        'The winner and the runner-up teams must be different',
      );
    const [winner, runnerUp] = await Promise.all([
      this.repo.findCompetitionParticipant(editionId, winnerClubId),
      this.repo.findCompetitionParticipant(editionId, runnerUpClubId),
    ]);
    if (!winner || !runnerUp)
      throw new BadRequestException(
        "You can't assign a team that is not participating in the given competition",
      );
    return this.repo.assignWinnerAndRunnerUp(editionId, careerId, {
      winnerClubId,
      runnerUpClubId,
      winnerNationalTeamId: null,
      runnerUpNationalTeamId: null,
    } satisfies Prisma.CompetitionEditionUncheckedUpdateInput);
  }
}

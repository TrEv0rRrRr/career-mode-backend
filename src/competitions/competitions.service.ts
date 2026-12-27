import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { CompetitionFormat, CompetitionType } from '@prisma/client';
import { CareerAccessService } from '../careers/career-access.service.ts';
import { ClubsService } from '../clubs/clubs.service.ts';
import { MatchMapper } from '../matches/dto/mapper/match.mapper.ts';
import { NationalTeamsService } from '../national-teams/national-teams.service.ts';
import { SeasonsService } from '../seasons/seasons.service.ts';
import { StadiumsService } from '../stadiums/stadiums.service.ts';
import { CompetitionsRepository } from './competitions.repository.ts';
import { ChangeEditionFinalStadiumDto } from './dto/change-edition-final-stadium.dto.ts';
import { CreateManyEditionsDto } from './dto/create-many-editions.dto.ts';
import { CompetitionMapper } from './dto/mapper/competition.mapper.ts';
import { UpdateCompetitionEditionDto } from './dto/update-competition-edition.dto.ts';
import { CompetitionEditionQueryService } from './services/competition-edition-query.service.ts';

@Injectable()
export class CompetitionsService {
  constructor(
    private repo: CompetitionsRepository,
    private clubsService: ClubsService,
    private seasonService: SeasonsService,
    private nationalTeamsService: NationalTeamsService,
    private stadiumsService: StadiumsService,
    private careerAccessService: CareerAccessService,
    private competitionEditionQueryService: CompetitionEditionQueryService,
  ) {}

  findCompetitionById(id: number) {
    return this.competitionEditionQueryService.findCompetitionById(id);
  }

  async findCompetitions() {
    const competition = await this.repo.findAll();

    return competition.map((c) => CompetitionMapper.toResponse(c));
  }

  async findCompetitionsByType(type: CompetitionType) {
    const competition = await this.repo.findByType(type);

    return competition.map((c) => CompetitionMapper.toResponse(c));
  }

  async findCompetitionsByFormat(format: CompetitionFormat) {
    const competition = await this.repo.findByFormat(format);

    return competition.map((c) => CompetitionMapper.toResponse(c));
  }

  // ! Competition Edition methods
  async findEditionsByCompetition(
    competitionId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findCompetitionById(competitionId);

    const cES = await this.repo.findEditionsByCompetition(
      competitionId,
      careerId,
    );

    return cES.map((cEs) => CompetitionMapper.editionsToResponse(cEs));
  }

  findCompetitionEditionById(
    editionId: number,
    careerId: number,
    userId: number,
  ) {
    return this.competitionEditionQueryService.findCompetitionEditionById(
      editionId,
      careerId,
      userId,
    );
  }

  findEditionByCompetitionAndSeason(
    careerId: number,
    userId: number,
    competitionId: number,
    seasonId: number,
  ) {
    return this.competitionEditionQueryService.findEditionByCompetitionAndSeason(
      careerId,
      userId,
      competitionId,
      seasonId,
    );
  }

  async findEditionsOfTheCurrentSeason(careerId: number, userId: number) {
    const season = await this.seasonService.findCurrentSeason(careerId, userId);

    const editions = await this.repo.findEditionsOfTheCurrentSeason(season.id);

    return editions.map((e) => CompetitionMapper.editionsToResponse(e));
  }

  async findEditionsBySeason(
    seasonId: number,
    careerId: number,
    userId: number,
  ) {
    await this.seasonService.findSeasonById(seasonId, careerId, userId);

    const editions = await this.repo.findEditionsBySeason(seasonId);

    return editions.map((e) => CompetitionMapper.editionsToResponse(e));
  }

  async createEditionsForTheCurrentSeason(
    careerId: number,
    userId: number,
    data: CreateManyEditionsDto[],
  ) {
    const season = await this.seasonService.findCurrentSeason(careerId, userId);

    const competitionIds = data.map((d) => d.competitionId);

    if (new Set(competitionIds).size !== competitionIds.length)
      throw new ConflictException(
        'A competition cannot have more than one edition in the request',
      );

    await Promise.all(
      data.map(async (d) => {
        const competition = await this.findCompetitionById(d.competitionId);

        if (competition.format !== CompetitionFormat.LEAGUE) {
          if (!d.finalStadiumId)
            throw new BadRequestException(
              "If the competition doesn't have a league format, then you have to assign a stadium for the final.",
            );

          await this.stadiumsService.findStadiumById(d.finalStadiumId);
        }
      }),
    );

    const existingEditions = await Promise.all(
      data.map((d) =>
        this.repo.findEditionByCompetitionAndSeason(
          d.competitionId,
          season.id,
          careerId,
        ),
      ),
    );

    if (existingEditions.some((edition) => edition !== null))
      throw new ConflictException(
        "There's a competition with an edition already created for the current season",
      );

    return this.repo.createEditionsForTheCurrentSeason(season.id, data);
  }

  async changeEditionFinalStadium(
    careerId: number,
    userId: number,
    editionId: number,
    data: ChangeEditionFinalStadiumDto,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findCompetitionEditionById(editionId, careerId, userId);
    await this.stadiumsService.findStadiumById(data.finalStadiumId);

    const currentEditions = await this.findEditionsOfTheCurrentSeason(
      careerId,
      userId,
    );

    const isTheStadiumInUse = currentEditions.some(
      (e) => e.id !== editionId && e.finalStadium.id === data.finalStadiumId,
    );

    if (isTheStadiumInUse)
      throw new ConflictException(
        'This stadium is already set for another competition edition',
      );

    return this.repo.changeEditionFinalStadium(editionId, careerId, data);
  }

  async assignWinnerAndRunnerUp(
    careerId: number,
    userId: number,
    competitionId: number,
    editionId: number,
    data: UpdateCompetitionEditionDto,
  ) {
    return this.competitionEditionQueryService.assignWinnerAndRunnerUp(
      competitionId,
      editionId,
      data,
      careerId,
      userId,
    );
  }

  // ! Competition Participant Methods

  async findCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    return this.competitionEditionQueryService.findCompetitionParticipants(
      careerId,
      userId,
      competitionEditionId,
    );
  }

  async findNationalTeamCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    return this.competitionEditionQueryService.findNationalTeamCompetitionParticipants(
      careerId,
      userId,
      competitionEditionId,
    );
  }

  async findAllCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    return this.competitionEditionQueryService.findAllCompetitionParticipants(
      careerId,
      userId,
      competitionEditionId,
    );
  }

  async findLeagueStandings(
    competitionEditionId: number,
    careerId: number,
    userId: number,
  ) {
    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    if (edition.competition.format !== CompetitionFormat.LEAGUE) {
      throw new BadRequestException(
        'Standings are only available for league competitions.',
      );
    }

    const leagueStandings =
      await this.repo.findLeagueStandings(competitionEditionId);

    return leagueStandings.map((lS) =>
      CompetitionMapper.mapParticipantClubs(lS),
    );
  }

  async countCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    return edition.competition.type === CompetitionType.NATIONAL_TEAMS
      ? this.repo.countNationalTeamCompetitionParticipants(competitionEditionId)
      : this.repo.countCompetitionParticipants(competitionEditionId);
  }

  async registerParticipant(
    competitionEditionId: number,
    participantIds: number[],
    careerId: number,
    userId: number,
  ) {
    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    const isNationalTeamsCompetition =
      edition.competition.type === CompetitionType.NATIONAL_TEAMS;

    if (new Set(participantIds).size !== participantIds.length)
      throw new ConflictException(
        'A participant cannot be registered more than once',
      );

    const nationalTeams = isNationalTeamsCompetition
      ? await Promise.all(
          participantIds.map((id) =>
            this.nationalTeamsService.findNationalTeamById(id),
          ),
        )
      : [];

    const clubs = isNationalTeamsCompetition
      ? []
      : await Promise.all(
          participantIds.map((id) => this.clubsService.findClubById(id)),
        );

    const participants = await Promise.all(
      participantIds.map((id) =>
        isNationalTeamsCompetition
          ? this.repo.findNationalTeamCompetitionParticipant(
              competitionEditionId,
              id,
            )
          : this.repo.findCompetitionParticipant(competitionEditionId, id),
      ),
    );

    if (
      edition.competition.confederation !== null &&
      (nationalTeams.some(
        (nationalTeam) =>
          nationalTeam.confederation !== edition.competition.confederation,
      ) ||
        clubs.some(
          (club) => club.confederation !== edition.competition.confederation,
        ))
    )
      throw new BadRequestException(
        "You can't register a participant from a different confederation",
      );

    const isANationalCompetition =
      edition.competition.type === CompetitionType.CUP ||
      edition.competition.type === CompetitionType.LEAGUE ||
      edition.competition.type === CompetitionType.SUPER_CUP;

    if (
      isANationalCompetition &&
      clubs.some((club) => club.countryId !== edition.competition.countryId)
    )
      throw new BadRequestException(
        "You can't register a participant from a different country",
      );

    if (participants.some((participant) => participant))
      throw new ConflictException(
        'This participant has already been registered',
      );

    const registeredParticipants = await this.countCompetitionParticipants(
      competitionEditionId,
      careerId,
      userId,
    );

    if (
      registeredParticipants + participantIds.length >
      edition.competition.maxTeamsNumber
    )
      throw new BadRequestException(
        "You can't register more participants, the maximum number has been reached",
      );

    return isNationalTeamsCompetition
      ? this.repo.registerNationalTeamParticipants(
          competitionEditionId,
          participantIds,
        )
      : this.repo.registerParticipant(competitionEditionId, participantIds);
  }

  async replaceCompetitionParticipants(
    careerId: number,
    userId: number,
    competitionEditionId: number,
    participantIds: number[],
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    const isANationalCompetition =
      edition.competition.type === CompetitionType.CUP ||
      edition.competition.type === CompetitionType.LEAGUE ||
      edition.competition.type === CompetitionType.SUPER_CUP;

    const isNationalTeamsCompetition =
      edition.competition.type === CompetitionType.NATIONAL_TEAMS;

    if (participantIds.length > edition.competition.maxTeamsNumber)
      throw new BadRequestException(
        "You can't register more participants, the maximum number has been reached",
      );

    if (new Set(participantIds).size !== participantIds.length)
      throw new ConflictException(
        'A participant cannot be registered more than once',
      );

    if (isNationalTeamsCompetition) {
      const nationalTeams = await Promise.all(
        participantIds.map((id) =>
          this.nationalTeamsService.findNationalTeamById(id),
        ),
      );

      if (
        edition.competition.confederation !== null &&
        nationalTeams.some(
          (nt) => nt.confederation !== edition.competition.confederation,
        )
      )
        throw new BadRequestException(
          "You can't register a participant from a different confederation",
        );

      return this.repo.replaceNationalTeamCompetitionParticipants(
        competitionEditionId,
        participantIds,
      );
    }

    const clubs = await Promise.all(
      participantIds.map((id) => this.clubsService.findClubById(id)),
    );

    if (
      edition.competition.confederation !== null &&
      clubs.some(
        (club) => club.confederation !== edition.competition.confederation,
      )
    )
      throw new BadRequestException(
        "You can't register a participant from a different confederation",
      );

    if (
      isANationalCompetition &&
      clubs.some((club) => club.countryId !== edition.competition.countryId)
    )
      throw new BadRequestException(
        "You can't register a participant from a different country",
      );

    return this.repo.replaceCompetitionParticipants(
      competitionEditionId,
      participantIds,
    );
  }

  async deleteCompetitionParticipant(
    careerId: number,
    userId: number,
    competitionEditionId: number,
    participantId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    if (edition.competition.type === CompetitionType.NATIONAL_TEAMS) {
      await this.nationalTeamsService.findNationalTeamById(participantId);
      return this.repo.deleteNationalTeamCompetitionParticipant(
        competitionEditionId,
        participantId,
      );
    }

    await this.clubsService.findClubById(participantId);
    return this.repo.deleteCompetitionParticipant(
      competitionEditionId,
      participantId,
    );
  }

  async findCompetitionParticipant(
    careerId: number,
    userId: number,
    competitionEditionId: number,
    clubId: number,
    message?: string,
  ) {
    return this.competitionEditionQueryService.findCompetitionParticipant(
      competitionEditionId,
      clubId,
      careerId,
      userId,
      message,
    );
  }

  async findCompetitionEditionMatches(
    careerId: number,
    userId: number,
    competitionEditionId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    const cEM = await this.repo.findCompetitionMatches(competitionEditionId);

    return cEM.map((match) => MatchMapper.toResponse(match));
  }

  async findCompetitionGroups(
    careerId: number,
    userId: number,
    competitionId: number,
    competitionEditionId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const edition = await this.findCompetitionEditionById(
      competitionEditionId,
      careerId,
      userId,
    );

    if (edition.competitionId !== competitionId) {
      throw new BadRequestException(
        'The competition edition does not belong to this competition.',
      );
    }

    if (edition.competition.format !== CompetitionFormat.GROUPS_AND_KNOCKOUT) {
      throw new BadRequestException(
        'Groups are only available for GROUPS_AND_KNOCKOUT competitions.',
      );
    }

    const participants =
      await this.repo.findCompetitionGroupParticipants(competitionEditionId);

    const pt = participants.map((pt) =>
      CompetitionMapper.mapParticipantClubs(pt),
    );

    const groups: Record<string, typeof pt> = {};

    for (const participant of pt) {
      if (participant.group === null) continue;

      (groups[participant.group] ??= []).push(participant);
    }

    return groups;
  }
}

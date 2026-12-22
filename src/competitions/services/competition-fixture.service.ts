import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import {
  CompetitionEdition,
  CompetitionFormat,
  CompetitionType,
  MatchType,
} from '@prisma/client';
import { calendarTemplates } from '../../common/calendar/calendarTemplates.ts';
import { generateKnockoutBracket } from '../../common/fixtures/groups-knockout/generate-bracket.fixture.ts';
import { generateGroupFixture } from '../../common/fixtures/groups-knockout/generate-group.fixture.ts';
import { generateLeagueFixture } from '../../common/fixtures/league/league-20.fixture.ts';
import { generateSuperCupPairing } from '../../common/fixtures/super-cup.fixture.ts';
import { isTwoLeggedKnockoutRound } from '../../common/helpers/knockouts/isTwoLeggedKnockoutRound.ts';
import { CalendarEntry } from '../../common/types/CalendarEntry.ts';
import { MatchPairing } from '../../common/types/MatchPairing.ts';
import { ParticipatingClub } from '../../common/types/ParticipatingClub.ts';
import { CreatePairingDto } from '../../knockout-round/dto/create-knockout-pairing.dto.ts';
import { KnockoutRoundResponseDto } from '../../knockout-round/dto/response/knockout-round-response.dto.ts';
import { CreateMatchDto } from '../../matches/dto/create-match.dto.ts';
import { MatchesService } from '../../matches/matches.service.ts';
import { SeasonsService } from '../../seasons/seasons.service.ts';
import { CompetitionEditionQueryService } from './competition-edition-query.service.ts';

@Injectable()
export class CompetitionFixtureService {
  constructor(
    private readonly competitionEditionQueryService: CompetitionEditionQueryService,
    @Inject(forwardRef(() => MatchesService))
    private readonly matchesService: MatchesService,
    private readonly seasonService: SeasonsService,
  ) {}

  private findCalendarEntry(calendar: CalendarEntry[], match: MatchPairing) {
    return calendar.find((entry) => {
      if (match.matchday !== undefined) {
        return entry.matchday === match.matchday;
      }

      if (match.leg !== undefined) {
        return entry.matchType === match.matchType && entry.leg === match.leg;
      }

      return entry.matchType === match.matchType;
    });
  }

  private mergeFixtureWithCalendar(
    fixture: MatchPairing[],
    calendar: CalendarEntry[],
    participantClubs: ParticipatingClub[],
    competitionEdition: CompetitionEdition,
  ) {
    const matches: CreateMatchDto[] = [];

    const clubsMap = new Map(participantClubs.map((t) => [t.club.id, t.club]));

    for (const match of fixture) {
      const day = this.findCalendarEntry(calendar, match);

      if (!day)
        throw new BadRequestException(
          `No calendar entry found for ${match.matchType} ${match.leg ?? ''}`,
        );

      const homeClub = clubsMap.get(match.homeClubId);

      if (!homeClub)
        throw new BadRequestException(
          `Club ${match.homeClubId} was not found among competition participants`,
        );

      matches.push({
        homeClubId: match.homeClubId,
        awayClubId: match.awayClubId,
        date: day.date,
        stadiumId:
          match.matchType === MatchType.FINAL &&
          competitionEdition.finalStadiumId
            ? competitionEdition.finalStadiumId
            : homeClub.stadiumId,
        matchday: day.matchday,
        leg: match.leg,
      });
    }

    return matches;
  }

  async generateCompetitionFixture(
    competitionEditionId: number,
    careerId: number,
    userId: number,
  ) {
    const competitionEdition =
      await this.competitionEditionQueryService.findCompetitionEditionById(
        competitionEditionId,
        careerId,
        userId,
      );

    const competition = competitionEdition.competition;

    const season = await this.seasonService.findSeasonById(
      competitionEdition.seasonId,
      careerId,
      userId,
    );

    const [year1, year2] = season.code.split('/');

    const participantClubs =
      await this.competitionEditionQueryService.findCompetitionParticipants(
        competitionEditionId,
        careerId,
        userId,
      );

    if (participantClubs.length <= 1)
      throw new BadRequestException(
        'To generate a fixture, you have to register at least 2 clubs in a competition',
      );

    const existingMatches =
      await this.matchesService.countMatchesByCompetitionEdition(
        competitionEditionId,
        careerId,
        userId,
      );

    if (existingMatches > 0)
      throw new BadRequestException(
        'The fixture has already been generated for this competition edition.',
      );

    let fixture: MatchPairing[];
    let matchType: MatchType;

    switch (competition.format) {
      case CompetitionFormat.SUPER_CUP:
        fixture = generateSuperCupPairing(participantClubs);
        matchType = MatchType.FINAL;
        break;
      case CompetitionFormat.GROUPS_AND_KNOCKOUT:
        throw new BadRequestException(
          'Create group-stage matches through the groups endpoint and knockout matches through knockout-round pairings.',
        );
      case CompetitionFormat.LEAGUE:
        fixture = generateLeagueFixture(participantClubs);
        matchType = MatchType.LEAGUE;
        break;
      case CompetitionFormat.KNOCKOUT:
        throw new BadRequestException(
          'Create knockout matches through knockout-round pairings.',
        );
      default:
        throw new BadRequestException('Unsupported competition format');
    }

    // Obtener el calendario correspondiente (fechas)
    const calendar = calendarTemplates[competition.name](year1, year2);

    // Combinar fixture + calendario

    const scheduledMatches = this.mergeFixtureWithCalendar(
      fixture,
      calendar,
      participantClubs,
      competitionEdition,
    );

    if (competition.format === CompetitionFormat.SUPER_CUP) {
      return this.matchesService.createMatch(
        competitionEdition.id,
        scheduledMatches[0],
        careerId,
        userId,
      );
    }

    return this.matchesService.createManyMatches(
      competitionEdition.id,
      matchType,
      scheduledMatches,
      careerId,
      userId,
    );
  }

  async createCompetitionGroups(
    competitionEditionId: number,
    groups: Record<string, number[]>,
    careerId: number,
    userId: number,
  ) {
    const competitionEdition =
      await this.competitionEditionQueryService.findCompetitionEditionById(
        competitionEditionId,
        careerId,
        userId,
      );

    const competition = competitionEdition.competition;

    if (competition.format !== CompetitionFormat.GROUPS_AND_KNOCKOUT) {
      throw new BadRequestException(
        'Groups can only be created for GROUPS_AND_KNOCKOUT competitions.',
      );
    }

    if (
      !groups ||
      typeof groups !== 'object' ||
      Array.isArray(groups) ||
      Object.keys(groups).length === 0
    ) {
      throw new BadRequestException('At least one group must be provided.');
    }

    const groupEntries = Object.entries(groups);
    const participantClubs =
      await this.competitionEditionQueryService.findCompetitionParticipants(
        competitionEditionId,
        careerId,
        userId,
      );
    const participantIds = participantClubs.map(({ club }) => club.id);
    const assignedIds: number[] = [];
    const expectedClubsPerGroup =
      competition.teamsPerGroup ?? groupEntries[0][1]?.length;

    for (const [groupName, clubIds] of groupEntries) {
      if (
        !groupName.trim() ||
        !Array.isArray(clubIds) ||
        clubIds.length === 0
      ) {
        throw new BadRequestException(
          'Every group must have a name and at least one club.',
        );
      }

      if (clubIds.length !== expectedClubsPerGroup) {
        throw new BadRequestException(
          `Every group must contain exactly ${expectedClubsPerGroup} clubs.`,
        );
      }

      if (clubIds.some((clubId) => !Number.isInteger(clubId) || clubId <= 0)) {
        throw new BadRequestException(
          `Group ${groupName} contains an invalid club id.`,
        );
      }

      assignedIds.push(...clubIds);
    }

    if (
      competition.groups !== null &&
      groupEntries.length !== competition.groups
    ) {
      throw new BadRequestException(
        `This competition requires exactly ${competition.groups} groups.`,
      );
    }

    if (
      new Set(assignedIds).size !== assignedIds.length ||
      participantIds.length !== assignedIds.length ||
      participantIds.some((clubId) => !assignedIds.includes(clubId))
    ) {
      throw new BadRequestException(
        'Every participating club must be assigned to exactly one group.',
      );
    }

    const existingMatches =
      await this.matchesService.countMatchesByCompetitionEdition(
        competitionEditionId,
        careerId,
        userId,
      );

    if (existingMatches > 0) {
      throw new BadRequestException(
        'Matches already exist for this competition edition.',
      );
    }

    const season = await this.seasonService.findSeasonById(
      competitionEdition.seasonId,
      careerId,
      userId,
    );
    const [year1, year2] = season.code.split('/');
    const calendarGenerator = calendarTemplates[competition.name];

    if (!calendarGenerator) {
      throw new BadRequestException(
        `No calendar template found for ${competition.name}`,
      );
    }

    const calendar = calendarGenerator(year1, year2);
    const groupMatchdays = calendar
      .filter(
        (entry) =>
          entry.matchType === MatchType.GROUP_STAGE &&
          entry.matchday !== undefined,
      )
      .map(({ matchday }) => matchday!);

    const fixture = generateGroupFixture(groups, groupMatchdays);
    const scheduledMatches = this.mergeFixtureWithCalendar(
      fixture,
      calendar,
      participantClubs,
      competitionEdition,
    );

    return this.matchesService.createGroupStageMatches(
      competitionEditionId,
      groups,
      scheduledMatches,
      careerId,
      userId,
    );
  }

  async generateKnockoutRoundMatches(
    knockoutRound: KnockoutRoundResponseDto,
    pairings: CreatePairingDto[],
    careerId: number,
    userId: number,
  ) {
    const competitionEdition =
      await this.competitionEditionQueryService.findCompetitionEditionById(
        knockoutRound.competitionEditionId,
        careerId,
        userId,
      );

    const competition = competitionEdition.competition;

    const isTwoLeggedRound = isTwoLeggedKnockoutRound(
      knockoutRound.type,
      competition.hasTwoLeggedKnockout,
    );

    const season = await this.seasonService.findSeasonById(
      competitionEdition.seasonId,
      careerId,
      userId,
    );

    const [year1, year2] = season.code.split('/');

    const calendarGenerator = calendarTemplates[competition.name];

    if (!calendarGenerator) {
      throw new BadRequestException(
        `No calendar template found for ${competition.name}`,
      );
    }

    const calendar = calendarGenerator(year1, year2);

    if (competition.type === CompetitionType.NATIONAL_TEAMS) {
      const qualifiedNationalTeamIds = new Set(
        knockoutRound.qualifiedNationalTeams.map(({ id }) => id),
      );
      const participants =
        await this.competitionEditionQueryService.findNationalTeamCompetitionParticipants(
          competitionEdition.id,
          careerId,
          userId,
        );
      const qualifiedNationalTeams = participants
        .filter(({ nationalTeamId }) =>
          qualifiedNationalTeamIds.has(nationalTeamId),
        )
        .map(({ nationalTeam }) => nationalTeam);
      const nationalTeamsById = new Map(
        qualifiedNationalTeams.map((nationalTeam) => [
          nationalTeam.id,
          nationalTeam,
        ]),
      );

      if (qualifiedNationalTeams.length !== qualifiedNationalTeamIds.size) {
        throw new BadRequestException(
          'Every qualified national team must participate in this competition edition.',
        );
      }

      const nationalTeamTies = pairings.map((pairing) => {
        const fixture = generateKnockoutBracket(
          {
            homeClubId: pairing.homeNationalTeamId!,
            awayClubId: pairing.awayNationalTeamId!,
            matchType: knockoutRound.type,
          },
          isTwoLeggedRound,
        );

        return fixture.map((match) => {
          const day = this.findCalendarEntry(calendar, match);
          if (!day)
            throw new BadRequestException(
              `No calendar entry found for ${match.matchType} ${match.leg ?? ''}`,
            );

          const homeNationalTeam = nationalTeamsById.get(match.homeClubId);
          if (!homeNationalTeam)
            throw new BadRequestException(
              `National team ${match.homeClubId} was not found among competition participants`,
            );

          return {
            homeNationalTeamId: match.homeClubId,
            awayNationalTeamId: match.awayClubId,
            date: day.date,
            stadiumId:
              match.matchType === MatchType.FINAL &&
              competitionEdition.finalStadiumId
                ? competitionEdition.finalStadiumId
                : homeNationalTeam.stadiumId,
            matchday: day.matchday,
            leg: match.leg,
          };
        });
      });

      return this.matchesService.createKnockoutRoundMatches(
        knockoutRound.id,
        competitionEdition.id,
        knockoutRound.type,
        nationalTeamTies,
      );
    }

    const qualifiedClubIds = new Set(
      knockoutRound.qualifiedClubs.map((club) => club.id),
    );
    const participantClubs =
      await this.competitionEditionQueryService.findCompetitionParticipants(
        competitionEdition.id,
        careerId,
        userId,
      );
    const qualifiedClubs = participantClubs.filter(({ club }) =>
      qualifiedClubIds.has(club.id),
    );

    if (qualifiedClubs.length !== qualifiedClubIds.size)
      throw new BadRequestException(
        'Every qualified club must participate in this competition edition.',
      );

    const participatingClubs: ParticipatingClub[] = qualifiedClubs.map(
      ({ club }) => ({
        club,
        position: null,
      }),
    );

    const matchesByPairing = pairings.map((pairing) => {
      if (pairing.homeClubId === undefined || pairing.awayClubId === undefined)
        throw new BadRequestException(
          'Each pairing must include homeClubId and awayClubId.',
        );

      const fixture = generateKnockoutBracket(
        {
          homeClubId: pairing.homeClubId,
          awayClubId: pairing.awayClubId,
          matchType: knockoutRound.type,
        },
        isTwoLeggedRound,
      );

      return this.mergeFixtureWithCalendar(
        fixture,
        calendar,
        participatingClubs,
        competitionEdition,
      );
    });

    return this.matchesService.createKnockoutRoundMatches(
      knockoutRound.id,
      competitionEdition.id,
      knockoutRound.type,
      matchesByPairing,
    );
  }
}

import {
  Competition,
  CompetitionEdition,
  CompetitionFormat,
  CompetitionParticipant,
  CompetitionType,
  Match,
  NationalTeamCompetitionParticipant,
  Prisma,
} from '@prisma/client';
import { ChangeEditionFinalStadiumDto } from '../dto/change-edition-final-stadium.dto.ts';
import { CreateManyEditionsDto } from '../dto/create-many-editions.dto.ts';

export interface CompetitionsRepositoryContract {
  findById(id: number): Promise<Competition | null>;
  findAll(): Promise<Competition[]>;
  findByType(type: CompetitionType): Promise<Competition[]>;
  findByFormat(format: CompetitionFormat): Promise<Competition[]>;

  // ! Competition Edition queries
  findEditionsByCompetition(
    competitionId: number,
    careerId: number,
  ): Promise<CompetitionEdition[]>;

  findEditionById(
    editionId: number,
    careerId: number,
  ): Promise<CompetitionEdition | null>;

  findEditionByCompetitionAndSeason(
    competitionId: number,
    seasonId: number,
    careerId: number,
  ): Promise<CompetitionEdition | null>;

  findEditionsOfTheCurrentSeason(
    seasonId: number,
  ): Promise<CompetitionEdition[]>;

  findEditionsBySeason(seasonId: number): Promise<CompetitionEdition[]>;

  createEditionsForTheCurrentSeason(
    seasonId: number,
    data: CreateManyEditionsDto[],
  ): Promise<unknown>;

  changeEditionFinalStadium(
    editionId: number,
    careerId: number,
    data: ChangeEditionFinalStadiumDto,
  ): Promise<unknown>;

  assignWinnerAndRunnerUp(
    editionId: number,
    careerId: number,
    data: Prisma.CompetitionEditionUncheckedUpdateInput,
  ): Promise<unknown>;

  // ! Competition Participant queries
  findCompetitionParticipant(
    competitionEditionId: number,
    clubId: number,
  ): Promise<CompetitionParticipant | null>;

  findNationalTeamCompetitionParticipant(
    competitionEditionId: number,
    nationalTeamId: number,
  ): Promise<NationalTeamCompetitionParticipant | null>;

  findCompetitionParticipants(
    competitionEditionId: number,
  ): Promise<CompetitionParticipant[]>;

  findNationalTeamCompetitionParticipants(
    competitionEditionId: number,
  ): Promise<NationalTeamCompetitionParticipant[]>;

  findLeagueStandings(
    competitionEditionId: number,
  ): Promise<CompetitionParticipant[]>;

  findCompetitionGroupParticipants(
    competitionEditionId: number,
  ): Promise<CompetitionParticipant[]>;

  registerParticipant(
    competitionEditionId: number,
    clubIds: number[],
  ): Promise<unknown>;

  registerNationalTeamParticipants(
    competitionEditionId: number,
    nationalTeamIds: number[],
  ): Promise<unknown>;

  countCompetitionParticipants(competitionEditionId: number): Promise<number>;

  countNationalTeamCompetitionParticipants(
    competitionEditionId: number,
  ): Promise<number>;

  replaceCompetitionParticipants(
    competitionEditionId: number,
    clubIds: number[],
  ): Promise<unknown>;

  replaceNationalTeamCompetitionParticipants(
    competitionEditionId: number,
    nationalTeamIds: number[],
  ): Promise<unknown>;

  deleteCompetitionParticipant(
    competitionEditionId: number,
    clubId: number,
  ): Promise<unknown>;

  deleteNationalTeamCompetitionParticipant(
    competitionEditionId: number,
    nationalTeamId: number,
  ): Promise<unknown>;

  // ! Competition Matches
  findCompetitionMatches(competitionEditionId: number): Promise<Match[]>;
}

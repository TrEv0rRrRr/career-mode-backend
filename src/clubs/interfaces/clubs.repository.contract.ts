import {
  CareerManagerClub,
  Club,
  ClubSeasonStats,
  Competition,
  Match,
  PlayerClub,
  PlayerSeasonStats,
} from '@prisma/client';
import { CreateClubDto } from '../dto/create-club.dto.ts';
import { FireManagerDto } from '../dto/managers/fire-manager.dto.ts';
import { HireManagerDto } from '../dto/managers/hire-manager.dto.ts';
import { RenewManagerContractDto } from '../dto/managers/renew-manager-contract.dto.ts';
import { ChangePlayerJerseyNumberDto } from '../dto/players/change-player-jersey-number.dto.ts';
import { ReleasePlayerDto } from '../dto/players/release-player.dto.ts';
import { SignPlayerDto } from '../dto/players/sign-player.dto.ts';
import { UpdateClubDto } from '../dto/update-club.dto.ts';

export interface ClubsRepositoryContract {
  findById(id: number): Promise<Club | null>;

  findByLeague(leagueId: number): Promise<Club[]>;

  findClubCurrentLeague(
    clubId: number,
    careerId: number,
  ): Promise<Competition | null>;

  findByCountryId(countryId: number): Promise<Club[]>;

  findByName(name: string): Promise<Club | null>;

  findAll(): Promise<Club[]>;

  create(data: CreateClubDto): Promise<unknown>;

  createMany(data: CreateClubDto[]): Promise<unknown>;

  update(id: number, data: UpdateClubDto): Promise<unknown>;

  delete(id: number): Promise<unknown>;

  // ! Player Club Queries
  findPlayers(clubId: number, careerId: number): Promise<PlayerClub[]>;

  findPlayer(clubId: number, playerId: number): Promise<PlayerClub | null>;

  signPlayer(
    clubId: number,
    playerId: number,
    careerId: number,
    data: SignPlayerDto,
  ): Promise<unknown>;

  changePlayerJerseyNumber(
    playerClubId: number,
    careerId: number,
    data: ChangePlayerJerseyNumberDto,
  ): Promise<unknown>;

  releasePlayer(
    playerClubId: number,
    careerId: number,
    data: ReleasePlayerDto,
  ): Promise<unknown>;

  // ! Player Season Stats Queries
  findClubPlayerStats(clubId: number): Promise<PlayerSeasonStats[]>;

  findClubPlayerStatsBySeason(
    clubId: number,
    seasonId: number,
  ): Promise<PlayerSeasonStats[]>;

  // ! Club Season Queries
  findClubStats(clubId: number): Promise<ClubSeasonStats[]>;

  findClubStatsBySeason(
    clubId: number,
    seasonId: number,
  ): Promise<ClubSeasonStats | null>;

  // ! Club Matches Queries
  findClubMatches(clubId: number): Promise<Match[]>;

  // ! Manager Club Queries
  findCurrentManager(
    clubId: number,
    careerId: number,
  ): Promise<CareerManagerClub | null>;

  findClubManagerHistory(
    clubId: number,
    careerId: number,
  ): Promise<CareerManagerClub[]>;

  hireManager(
    clubId: number,
    managerId: number,
    careerId: number,
    data: HireManagerDto,
  ): Promise<unknown>;

  renewManagerContract(
    careerManagerClubId: number,
    careerId: number,
    data: RenewManagerContractDto,
  ): Promise<unknown>;

  fireManager(
    managerClubId: number,
    careerId: number,
    data: FireManagerDto,
  ): Promise<unknown>;

  fireAndHireManager(
    managerClubId: number,
    clubId: number,
    managerId: number,
    careerId: number,
    data: HireManagerDto,
  ): Promise<unknown>;
}

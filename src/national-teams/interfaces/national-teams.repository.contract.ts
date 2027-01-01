import {
  CareerManagerNationalTeam,
  Confederation,
  Match,
  NationalTeam,
  PlayerNationalTeam,
} from '@prisma/client';
import { FireManagerDto } from '../../clubs/dto/managers/fire-manager.dto.ts';
import { HireManagerDto } from '../../clubs/dto/managers/hire-manager.dto.ts';
import { RenewManagerContractDto } from '../../clubs/dto/managers/renew-manager-contract.dto.ts';
import { CreateNationalTeamDto } from '../dto/create-national-team.dto.ts';
import { CallUpPlayerDto } from '../dto/players/callup-player.dto.ts';
import { DismissPlayerDto } from '../dto/players/dismiss-player.dto.ts';
import { UpdateNationalTeamDto } from '../dto/update-national-team.dto.ts';

export interface NationalTeamsRepositoryContract {
  // ! NT Queries
  findById(id: number): Promise<NationalTeam | null>;

  findByConfederation(confederation: Confederation): Promise<NationalTeam[]>;

  findByName(name: string): Promise<NationalTeam | null>;

  findAll(): Promise<NationalTeam[]>;

  create(data: CreateNationalTeamDto): Promise<unknown>;

  createMany(data: CreateNationalTeamDto[]): Promise<unknown>;

  update(id: number, data: UpdateNationalTeamDto): Promise<unknown>;

  delete(id: number): Promise<unknown>;

  // ! National Team Matches Queries
  findNationalTeamMatches(ntId: number, careerId: number): Promise<Match[]>;

  // ! Player National Team Queries
  findCalledUpPlayers(
    ntId: number,
    careerId: number,
  ): Promise<PlayerNationalTeam[]>;

  callUpPlayer(
    playerId: number,
    nationalTeamId: number,
    careerId: number,
    data: CallUpPlayerDto,
  ): Promise<unknown>;

  dismissPlayer(
    careerId: number,
    playerNtId: number,
    data: DismissPlayerDto,
  ): Promise<unknown>;

  // ! Manager National Team Queries
  findCurrentManager(
    nationalTeamId: number,
    careerId: number,
  ): Promise<CareerManagerNationalTeam | null>;

  findNationalTeamManagerHistory(
    nationalTeamId: number,
    careerId: number,
  ): Promise<CareerManagerNationalTeam[]>;

  hireManager(
    careerId: number,
    nationalTeamId: number,
    managerId: number,
    data: HireManagerDto,
  ): Promise<unknown>;

  renewManagerContract(
    careerManagerNationalTeamId: number,
    careerId: number,
    data: RenewManagerContractDto,
  ): Promise<unknown>;

  fireManager(
    careerId: number,
    managerTeamId: number,
    data: FireManagerDto,
  ): Promise<unknown>;

  fireAndHireManager(
    careerId: number,
    managerTeamId: number,
    nationalTeamId: number,
    managerId: number,
    data: HireManagerDto,
  ): Promise<unknown>;
}

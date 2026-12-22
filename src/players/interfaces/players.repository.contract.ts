import {
  Player,
  PlayerClub,
  PlayerNationalTeam,
  PlayerPosition,
  PlayerSeasonStats,
} from '@prisma/client';
import { CreatePlayerDto } from '../dto/player/create-player.dto.ts';
import { UpdatePlayerDto } from '../dto/player/update-player.dto.ts';
import { AssignPositionsDto } from '../dto/positions/assign-positions.dto.ts';
import { UpdatePlayerPositionDto } from '../dto/positions/update-player-position.dto.ts';

export interface PlayersRepositoryContract {
  clubExists(clubId: number): Promise<boolean>;

  // ! Player Queries

  findById(id: number): Promise<Player | null>;

  findAll(): Promise<Player[]>;

  findByName(name: string): Promise<Player | null>;

  create(data: CreatePlayerDto): Promise<unknown>;

  createMany(data: CreatePlayerDto[]): Promise<unknown>;

  update(id: number, data: UpdatePlayerDto): Promise<unknown>;

  delete(id: number): Promise<unknown>;

  // ! Player position Queries

  findPlayerPositions(playerId: number): Promise<PlayerPosition[]>;

  findPlayerPosition(
    playerId: number,
    positionId: number,
  ): Promise<PlayerPosition | null>;

  findAnotherMainPosition(
    playerId: number,
    positionId: number,
  ): Promise<PlayerPosition | null>;

  assignPositions(playerId: number, data: AssignPositionsDto): Promise<unknown>;

  replacePlayerPositions(
    playerId: number,
    data: AssignPositionsDto[],
  ): Promise<unknown>;

  makePositionsNotPrimary(playerId: number): Promise<unknown>;

  updatePlayerPosition(
    playerId: number,
    positionId: number,
    data: UpdatePlayerPositionDto,
  ): Promise<unknown>;

  deletePlayerPosition(playerId: number, positionId: number): Promise<unknown>;

  // ! Player club Queries

  findPlayerClubHistory(
    playerId: number,
    careerId: number,
  ): Promise<PlayerClub[]>;

  findCurrentClub(
    playerId: number,
    careerId: number,
  ): Promise<PlayerClub | null>;

  // ! Player season stats Queries

  findPlayerSeasonStats(
    playerId: number,
    careerId: number,
  ): Promise<PlayerSeasonStats[]>;

  findPlayerStatsBySeasonAndClub(
    playerId: number,
    clubId: number,
    seasonId: number,
    careerId: number,
  ): Promise<PlayerSeasonStats | null>;

  // ! Player National Team Queries

  findPlayerCurrentCallUp(
    playerId: number,
    careerId: number,
  ): Promise<PlayerNationalTeam | null>;

  findPlayerCallUpHistory(
    playerId: number,
    careerId: number,
  ): Promise<PlayerNationalTeam[]>;
}

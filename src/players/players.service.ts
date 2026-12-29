import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CareerAccessService } from '../careers/career-access.service.ts';
import { ClubNotFoundException } from '../clubs/exceptions/club-not-found.exception.ts';
import { SeasonsService } from '../seasons/seasons.service.ts';
import { PlayerMapper } from './dto/mapper/player.mapper.ts';
import { CreatePlayerDto } from './dto/player/create-player.dto.ts';
import { UpdatePlayerDto } from './dto/player/update-player.dto.ts';
import { AssignPositionsDto } from './dto/positions/assign-positions.dto.ts';
import { UpdatePlayerPositionDto } from './dto/positions/update-player-position.dto.ts';
import { PlayerNotFoundException } from './exceptions/player-not-found.exception.ts';
import { PlayersRepository } from './players.repository.ts';

@Injectable()
export class PlayersService {
  constructor(
    private repo: PlayersRepository,
    private seasonsService: SeasonsService,
    private careerAccessService: CareerAccessService,
  ) {}

  // ! Player Methods

  async findPlayers() {
    const players = await this.repo.findAll();

    return players.map((player) => PlayerMapper.toResponse(player));
  }

  async findPlayerById(id: number) {
    const player = await this.repo.findById(id);

    if (!player) throw new PlayerNotFoundException();

    return PlayerMapper.toResponse(player);
  }

  async findPlayerByName(name: string) {
    const player = await this.repo.findByName(name);

    if (!player) throw new PlayerNotFoundException();

    return PlayerMapper.toResponse(player);
  }

  async createPlayer(data: CreatePlayerDto) {
    const existing = await this.repo.findByName(data.name);

    if (existing)
      throw new ConflictException('A player with that name already exists');

    return this.repo.create(data);
  }

  async createManyPlayers(data: CreatePlayerDto[]) {
    const playerNames = data.map((player) => player.name);

    const existingPlayers = await Promise.all(
      playerNames.map((name) => this.repo.findByName(name)),
    );

    const isFullOfNulls = !existingPlayers.every((player) => player === null);

    if (isFullOfNulls)
      throw new ConflictException(`There's a player that already exists`);

    return this.repo.createMany(data);
  }

  async updatePlayer(id: number, data: UpdatePlayerDto) {
    await this.findPlayerById(id);

    return this.repo.update(id, data);
  }

  async deletePlayer(id: number) {
    await this.findPlayerById(id);

    return this.repo.delete(id);
  }

  // ! Player Position Methods

  async findPlayerPositions(playerId: number) {
    await this.findPlayerById(playerId);

    const playerPositions = await this.repo.findPlayerPositions(playerId);

    return playerPositions.map((pp) => PlayerMapper.positionsToResponse(pp));
  }

  async assignPositions(playerId: number, data: AssignPositionsDto) {
    await this.findPlayerById(playerId);

    const positions = await this.findPlayerPositions(playerId);

    const theresAMainPosition = positions.find(
      (position) => position.isPrimary,
    );

    if (theresAMainPosition)
      throw new ConflictException("There's already a main position");

    return this.repo.assignPositions(playerId, data);
  }

  async replacePlayerPositions(playerId: number, data: AssignPositionsDto[]) {
    await this.findPlayerById(playerId);

    return this.repo.replacePlayerPositions(playerId, data);
  }

  async updatePlayerPosition(
    playerId: number,
    positionId: number,
    data: UpdatePlayerPositionDto,
  ) {
    await this.findPlayerById(playerId);

    const playerPosition = await this.repo.findPlayerPosition(
      playerId,
      positionId,
    );

    const anotherMainPosition = await this.repo.findAnotherMainPosition(
      playerId,
      positionId,
    );

    if (playerPosition?.isPrimary && !data.isPrimary && !anotherMainPosition)
      throw new ConflictException(
        'A player cannot be left without a primary position.',
      );

    if (data.isPrimary) await this.repo.makePositionsNotPrimary(playerId);

    return this.repo.updatePlayerPosition(playerId, positionId, data);
  }

  async deletePlayerPosition(playerId: number, positionId: number) {
    await this.findPlayerById(playerId);

    return this.repo.deletePlayerPosition(playerId, positionId);
  }

  // ! Player Club Methods

  async findPlayerClubHistory(
    playerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findPlayerById(playerId);

    const history = await this.repo.findPlayerClubHistory(playerId, careerId);

    return history.map((h) => PlayerMapper.clubsToResponse(h));
  }

  async findCurrentClub(playerId: number, careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findPlayerById(playerId);

    const currentClub = await this.repo.findCurrentClub(playerId, careerId);

    if (!currentClub)
      throw new NotFoundException(
        'This player is not playing for a club currently',
      );

    return currentClub;
  }

  // ! Dev only
  async findCurrentClubs(playerIds: number[], careerId: number) {
    return this.repo.findCurrentClubs(playerIds, careerId);
  }

  // ! Player season stats Methods

  async findPlayerSeasonStats(
    playerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findPlayerById(playerId);

    const playerSeasonStats = await this.repo.findPlayerSeasonStats(
      playerId,
      careerId,
    );

    return playerSeasonStats.map((pss) =>
      PlayerMapper.seasonStatsToResponse(pss),
    );
  }

  async findPlayerClubSeasonStats(
    careerId: number,
    userId: number,
    playerId: number,
    clubId: number,
    seasonId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findPlayerById(playerId);
    if (!(await this.repo.clubExists(clubId)))
      throw new ClubNotFoundException();
    await this.seasonsService.findSeasonById(seasonId, careerId, userId);

    const playerClubSeasonStats =
      await this.repo.findPlayerStatsBySeasonAndClub(
        playerId,
        clubId,
        seasonId,
        careerId,
      );

    if (!playerClubSeasonStats)
      throw new BadRequestException(
        'This player has no stats because he has not played any match this season',
      );

    return PlayerMapper.clubSeasonStatsToResponse(playerClubSeasonStats);
  }

  // ! Player NT Methods

  async findPlayerCallUpHistory(
    playerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findPlayerById(playerId);
    const history = await this.repo.findPlayerCallUpHistory(playerId, careerId);
    return history.map((h) => PlayerMapper.nationalTeamsToResponse(h));
  }

  async findPlayerCurrentCallUp(
    careerId: number,
    userId: number,
    playerId: number,
  ) {
    const currentCallUp = await this.findPlayerCurrentCallUpIfExists(
      careerId,
      userId,
      playerId,
    );

    if (!currentCallUp)
      throw new BadRequestException(
        'This player has not been called up for his national team',
      );

    return PlayerMapper.nationalTeamsToResponse(currentCallUp);
  }

  async findPlayerCurrentCallUpIfExists(
    careerId: number,
    userId: number,
    playerId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    await this.findPlayerById(playerId);

    return this.repo.findPlayerCurrentCallUp(playerId, careerId);
  }
}

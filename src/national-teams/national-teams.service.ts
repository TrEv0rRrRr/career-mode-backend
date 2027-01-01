import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Confederation } from '@prisma/client';
import { CareerAccessService } from '../careers/career-access.service.ts';
import { FireManagerDto } from '../clubs/dto/managers/fire-manager.dto.ts';
import { HireManagerDto } from '../clubs/dto/managers/hire-manager.dto.ts';
import { ManagersService } from '../managers/managers.service.ts';
import { MatchMapper } from '../matches/dto/mapper/match.mapper.ts';
import { PlayersService } from '../players/players.service.ts';
import { CreateNationalTeamDto } from './dto/create-national-team.dto.ts';
import { NationalTeamMapper } from './dto/mapper/national-team.mapper.ts';
import { CallUpPlayerDto } from './dto/players/callup-player.dto.ts';
import { DismissPlayerDto } from './dto/players/dismiss-player.dto.ts';
import { UpdateNationalTeamDto } from './dto/update-national-team.dto.ts';
import { NationalTeamNotFoundException } from './exceptions/national-team-not-found.exception.ts';
import { NationalTeamsRepository } from './national-teams.repository.ts';

@Injectable()
export class NationalTeamsService {
  constructor(
    private repo: NationalTeamsRepository,
    private managersService: ManagersService,
    private playersService: PlayersService,
    private careerAccessService: CareerAccessService,
  ) {}

  async findNationalTeamById(id: number) {
    const nt = await this.repo.findById(id);

    if (!nt) throw new NationalTeamNotFoundException();

    return NationalTeamMapper.toResponse(nt);
  }

  async findNationalTeamByName(name: string) {
    const nt = await this.repo.findByName(name);

    if (!nt) throw new NationalTeamNotFoundException();

    return NationalTeamMapper.toResponse(nt);
  }

  async findAllNationalTeams() {
    const nts = await this.repo.findAll();

    return nts.map((nt) => NationalTeamMapper.toResponse(nt));
  }

  async findNationalTeamsByConfederation(conf: Confederation) {
    const nts = await this.repo.findByConfederation(conf);

    return nts.map((nt) => NationalTeamMapper.toResponse(nt));
  }

  async createNationalTeam(data: CreateNationalTeamDto) {
    const existing = await this.repo.findByName(data.name);

    if (existing)
      throw new ConflictException('A team with that name already exists');

    return this.repo.create(data);
  }

  async createManyNationalTeams(data: CreateNationalTeamDto[]) {
    const ntNames = data.map((nt) => nt.name);

    const existingNTs = await Promise.all(
      ntNames.map((name) => this.repo.findByName(name)),
    );

    const isFullOfNulls = !existingNTs.every((nt) => nt === null);

    if (isFullOfNulls)
      throw new ConflictException("There's a nt that already exists");

    return this.repo.createMany(data);
  }

  async updateNationalTeam(id: number, data: UpdateNationalTeamDto) {
    await this.findNationalTeamById(id);

    return this.repo.update(id, data);
  }

  async deleteNationalTeam(id: number) {
    await this.findNationalTeamById(id);

    return this.repo.delete(id);
  }

  // ! National Team Matches Methods

  async findNationalTeamMatches(
    ntId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(ntId);

    const ntm = await this.repo.findNationalTeamMatches(ntId, careerId);

    return ntm.map((ntm) => MatchMapper.toResponse(ntm));
  }

  // ! National Team Players Methods

  async findCalledUpPlayers(careerId: number, userId: number, ntId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(ntId);

    const cUP = await this.repo.findCalledUpPlayers(ntId, careerId);

    return cUP.map((cup) => NationalTeamMapper.calledUpPlayersToResponse(cup));
  }

  async callUpPlayer(
    careerId: number,
    userId: number,
    playerId: number,
    nationalTeamId: number,
    data: CallUpPlayerDto,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const player = await this.playersService.findPlayerById(playerId);

    const nt = await this.findNationalTeamById(nationalTeamId);

    const currentCallUp =
      await this.playersService.findPlayerCurrentCallUpIfExists(
        careerId,
        userId,
        playerId,
      );

    if (currentCallUp)
      throw new BadRequestException(
        'The player is already called up for a national team',
      );

    if (player.countryId !== nt.countryId)
      throw new BadRequestException(
        'The player cannot be called up for this national team',
      );

    if (data.endDate && data.endDate < data.startDate)
      throw new BadRequestException(
        'The end date cannot be before the start date',
      );

    return this.repo.callUpPlayer(playerId, nationalTeamId, careerId, data);
  }

  async dismissPlayer(
    careerId: number,
    userId: number,
    playerId: number,
    data: DismissPlayerDto,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    const currentCallUp =
      await this.playersService.findPlayerCurrentCallUpIfExists(
        careerId,
        userId,
        playerId,
      );

    if (!currentCallUp)
      throw new BadRequestException(
        'The player is not currently called up for a national team',
      );

    if (currentCallUp.startDate > data.endDate)
      throw new BadRequestException(
        'The end date cannot be before the start date',
      );

    return this.repo.dismissPlayer(careerId, currentCallUp.id, data);
  }

  // ! Manager Team Service Methods

  async findCurrentManager(
    careerId: number,
    userId: number,
    nationalTeamId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(nationalTeamId);

    const currentManager = await this.repo.findCurrentManager(
      nationalTeamId,
      careerId,
    );

    if (!currentManager) throw new NotFoundException('This nt has no manager');

    return NationalTeamMapper.mapManagers(currentManager);
  }

  async findManagerHistory(
    careerId: number,
    userId: number,
    nationalTeamId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(nationalTeamId);

    const history = await this.repo.findNationalTeamManagerHistory(
      nationalTeamId,
      careerId,
    );

    return history.map((h) => NationalTeamMapper.mapManagers(h));
  }

  async hireManager(
    careerId: number,
    userId: number,
    nationalTeamId: number,
    managerId: number,
    data: HireManagerDto,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(nationalTeamId);

    await this.managersService.findManagerById(managerId);

    const currentTeam =
      await this.managersService.findManagerCurrentNationalTeam(
        managerId,
        careerId,
        userId,
      );

    if (!('notFound' in currentTeam))
      throw new BadRequestException(
        'The manager is already managing another nt.',
      );

    if (data.endDate && data.endDate < data.startDate)
      throw new BadRequestException(
        'The end date cannot be before the start date',
      );

    return this.repo.hireManager(careerId, nationalTeamId, managerId, data);
  }

  async fireManager(
    careerId: number,
    userId: number,
    nationalTeamId: number,
    data: FireManagerDto,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(nationalTeamId);

    const currentManager = await this.findCurrentManager(
      careerId,
      userId,
      nationalTeamId,
    );

    if (currentManager.startDate > data.endDate)
      throw new BadRequestException(
        'The end date cannot be before the start date',
      );

    return this.repo.fireManager(careerId, currentManager.id, data);
  }

  async fireManagerAndHireANewOne(
    careerId: number,
    userId: number,
    nationalTeamId: number,
    managerId: number,
    data: HireManagerDto,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findNationalTeamById(nationalTeamId);

    await this.managersService.findManagerById(managerId);

    const currentManager = await this.findCurrentManager(
      careerId,
      userId,
      nationalTeamId,
    );

    const currentTeam =
      await this.managersService.findManagerCurrentNationalTeam(
        managerId,
        careerId,
        userId,
      );

    // Manager sacking validations

    if (!currentManager)
      throw new BadRequestException('This nt has no manager');

    if (currentManager.startDate > data.startDate)
      throw new BadRequestException(
        'The end date cannot be before the start date',
      );

    // Manager hiring validations

    if (!('notFound' in currentTeam))
      throw new BadRequestException(
        'The manager is already managing another nt.',
      );

    if (data.endDate && data.endDate < data.startDate)
      throw new BadRequestException(
        'The end date cannot be before the start date',
      );

    return this.repo.fireAndHireManager(
      careerId,
      currentManager.id,
      nationalTeamId,
      managerId,
      data,
    );
  }
}

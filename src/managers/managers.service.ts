import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CareerAccessService } from '../careers/career-access.service.ts';
import { CreateManagerDto } from './dto/create-manager.dto.ts';
import { ManagerMapper } from './dto/mapper/manager.mapper.ts';
import { UpdateManagerDto } from './dto/update-manager.dto.ts';
import { ManagerNotFoundException } from './exceptions/manager-not-found.exception.ts';
import { ManagersRepository } from './managers.repository.ts';

@Injectable()
export class ManagersService {
  constructor(
    private repo: ManagersRepository,
    private careerAccessService: CareerAccessService,
  ) {}

  async findManagers() {
    const managers = await this.repo.findAll();
    return managers.map((m) => ManagerMapper.toResponse(m));
  }

  async findManagerById(id: number) {
    const manager = await this.repo.findById(id);

    if (!manager) throw new ManagerNotFoundException();

    return ManagerMapper.toResponse(manager);
  }

  async createManager(data: CreateManagerDto) {
    const existing = await this.repo.findByName(data.name);

    if (existing)
      throw new ConflictException('A manager with that name already exists');

    return this.repo.create(data);
  }

  async createManyManagers(data: CreateManagerDto[]) {
    const managerNames = data.map((manager) => manager.name);

    const existingManagers = await Promise.all(
      managerNames.map((name) => this.repo.findByName(name)),
    );

    const isFullOfNulls = !existingManagers.every(
      (manager) => manager === null,
    );

    if (isFullOfNulls)
      throw new ConflictException("There's a manager that already exists");

    return this.repo.createMany(data);
  }

  async updateManager(id: number, data: UpdateManagerDto) {
    await this.findManagerById(id);

    return this.repo.update(id, data);
  }

  async deleteManager(id: number) {
    await this.findManagerById(id);

    return this.repo.delete(id);
  }

  // ! Manager Club Service Methods
  async findManagerCurrentClub(
    managerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findManagerById(managerId);

    const currentClub = await this.repo.findManagerCurrentClub(
      managerId,
      careerId,
    );

    return ManagerMapper.mapClubs(currentClub);
  }

  async findManagerClubHistory(
    managerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findManagerById(managerId);
    const history = await this.repo.findManagerClubHistory(managerId, careerId);
    return history.map((h) => ManagerMapper.mapClubs(h));
  }

  // ! Manager National Club Service Methods
  async findManagerCurrentNationalTeam(
    managerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findManagerById(managerId);

    const currentNationalTeam = await this.repo.findManagerCurrentNationalTeam(
      managerId,
      careerId,
    );

    return ManagerMapper.mapNationalTeams(currentNationalTeam);
  }

  async findManagerNationalTeamHistory(
    managerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);

    await this.findManagerById(managerId);
    const history = await this.repo.findManagerNationalTeamHistory(
      managerId,
      careerId,
    );
    return history.map((h) => ManagerMapper.mapNationalTeams(h));
  }

  // ! Career Manager Queries
  async findCareerManager(
    careerManagerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.careerAccessService.assertExists(careerId, userId);
    const manager = await this.repo.findCareerManager(
      careerManagerId,
      careerId,
    );
    if (!manager) throw new NotFoundException('Career Manager not found');

    return manager;
  }

  async findCareerManagerCurrentClub(
    careerManagerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.findCareerManager(careerManagerId, careerId, userId);

    return this.repo.findCareerManagerCurrentClub(careerManagerId, careerId);
  }

  async findCareerManagerClubHistory(
    careerManagerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.findCareerManager(careerManagerId, careerId, userId);

    return this.repo.findCareerManagerClubHistory(careerManagerId, careerId);
  }

  async findCareerManagerCurrentNationalTeam(
    careerManagerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.findCareerManager(careerManagerId, careerId, userId);

    return this.repo.findCareerManagerCurrentNationalTeam(
      careerManagerId,
      careerId,
    );
  }

  async findCareerManagerNationalTeamHistory(
    careerManagerId: number,
    careerId: number,
    userId: number,
  ) {
    await this.findCareerManager(careerManagerId, careerId, userId);

    return this.repo.findCareerManagerNationalTeamHistory(
      careerManagerId,
      careerId,
    );
  }
}

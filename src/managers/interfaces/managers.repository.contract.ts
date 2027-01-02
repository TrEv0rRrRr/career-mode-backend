import {
  CareerManager,
  CareerManagerClub,
  CareerManagerNationalTeam,
  Manager,
} from '@prisma/client';
import { CreateManagerDto } from '../dto/create-manager.dto.ts';
import { UpdateManagerDto } from '../dto/update-manager.dto.ts';

export interface ManagersRepositoryContract {
  findAll(): Promise<Manager[]>;
  findById(id: number): Promise<Manager | null>;
  findByName(name: string): Promise<Manager | null>;
  create(data: CreateManagerDto): Promise<unknown>;
  createMany(data: CreateManagerDto[]): Promise<unknown>;
  update(id: number, data: UpdateManagerDto): Promise<unknown>;
  delete(id: number): Promise<unknown>;

  // ! Manager Club Queries
  findManagerCurrentClub(
    managerId: number,
    careerId: number,
  ): Promise<CareerManagerClub | null>;
  findManagerClubHistory(
    managerId: number,
    careerId: number,
  ): Promise<CareerManagerClub[]>;

  // ! Manager National Club Queries
  findManagerCurrentNationalTeam(
    managerId: number,
    careerId: number,
  ): Promise<CareerManagerNationalTeam | null>;
  findManagerNationalTeamHistory(
    managerId: number,
    careerId: number,
  ): Promise<CareerManagerNationalTeam[]>;

  // ! Career Manager Queries
  findCareerManager(
    careerManagerId: number,
    careerId: number,
  ): Promise<CareerManager | null>;

  findCareerManagerCurrentClub(
    careerManagerId: number,
    careerId: number,
  ): Promise<CareerManagerClub | null>;

  findCareerManagerClubHistory(
    careerManagerId: number,
    careerId: number,
  ): Promise<CareerManagerClub[]>;

  findCareerManagerCurrentNationalTeam(
    careerManagerId: number,
    careerId: number,
  ): Promise<CareerManagerNationalTeam | null>;

  findCareerManagerNationalTeamHistory(
    careerManagerId: number,
    careerId: number,
  ): Promise<CareerManagerNationalTeam[]>;
}

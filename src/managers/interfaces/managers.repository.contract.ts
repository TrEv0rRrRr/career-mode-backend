import {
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
}

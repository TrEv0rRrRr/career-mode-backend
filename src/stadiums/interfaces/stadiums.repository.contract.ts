import { Stadium } from '@prisma/client';
import { CreateStadiumDto } from '../dto/create-stadium.dto.ts';
import { UpdateStadiumDto } from '../dto/update-stadium.dto.ts';

export interface StadiumsRepositoryContract {
  findById(id: number): Promise<Stadium | null>;

  findAll(): Promise<Stadium[]>;

  findByName(name: string): Promise<Stadium | null>;

  create(data: CreateStadiumDto): Promise<unknown>;

  createMany(data: CreateStadiumDto[]): Promise<unknown>;

  update(id: number, data: UpdateStadiumDto): Promise<unknown>;

  delete(id: number): Promise<unknown>;
}

import { Career } from '@prisma/client';
import { CreateCareerDto } from '../dto/create-career.dto.ts';

export interface CareersRepositoryContract {
  findCurrentCareer(userId: number): Promise<Career | null>;
  findCurrentCareerByClubId(
    clubId: number,
    userId: number,
  ): Promise<Career | null>;
  findById(id: number, userId: number): Promise<Career | null>;
  findAll(userId: number): Promise<Career[]>;
  create(data: CreateCareerDto, userId: number): Promise<Career>;
  completeCurrentCareer(careerId: number, userId: number): Promise<unknown>;
  completeCareer(careerId: number, userId: number): Promise<unknown>;
  delete(id: number, userId: number): Promise<unknown>;
}

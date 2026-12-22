import { ClubSeasonStats, Season } from '@prisma/client';
import { CreateSeasonDto } from '../dto/create-season.dto.ts';

export interface SeasonsRepositoryContract {
  findAll(careerId: number): Promise<Season[]>;

  findById(id: number, careerId: number): Promise<Season | null>;

  findCurrentSeason(careerId: number): Promise<Season | null>;

  findByCode(code: string, careerId: number): Promise<Season | null>;

  create(careerId: number, data: CreateSeasonDto): Promise<Season>;

  completeCurrentSeason(seasonId: number, careerId: number): Promise<unknown>;

  delete(id: number, careerId: number): Promise<unknown>;

  findAllClubStats(
    seasonId: number,
    careerId: number,
  ): Promise<ClubSeasonStats[]>;
}

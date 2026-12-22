import { ConflictException, Injectable } from '@nestjs/common';
import { CareerAccessService } from '../careers/career-access.service.ts';
import { CreateSeasonDto } from './dto/create-season.dto.ts';
import { SeasonMapper } from './dto/mapper/season.mapper.ts';
import { SeasonNotFoundException } from './exceptions/season-not-found.exception.ts';
import { SeasonsRepository } from './seasons.repository.ts';

@Injectable()
export class SeasonsService {
  constructor(
    private repo: SeasonsRepository,
    private careerAccessService: CareerAccessService,
  ) {}

  async findSeasons(careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const seasons = await this.repo.findAll(careerId);

    return seasons.map((s) => SeasonMapper.toResponse(s));
  }

  async findSeasonById(id: number, careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const season = await this.repo.findById(id, careerId);

    if (!season) throw new SeasonNotFoundException();

    return SeasonMapper.toResponse(season);
  }

  async findSeasonByCode(code: string, careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const season = await this.repo.findByCode(code, careerId);

    if (!season) throw new SeasonNotFoundException();

    return SeasonMapper.toResponse(season);
  }

  async createSeason(careerId: number, userId: number, data: CreateSeasonDto) {
    await this.careerAccessService.assertExists(careerId, userId);

    const existing = await this.repo.findByCode(data.code, careerId);

    if (existing) {
      throw new ConflictException('That season has already been created.');
    }

    return this.repo.create(careerId, data);
  }

  async completeCurrentSeason(careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const currentSeason = await this.repo.findCurrentSeason(careerId);

    if (!currentSeason) throw new SeasonNotFoundException();

    return this.repo.completeCurrentSeason(currentSeason.id, careerId);
  }

  async deleteSeason(id: number, careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const season = await this.repo.findById(id, careerId);

    if (!season) throw new SeasonNotFoundException();

    return this.repo.delete(id, careerId);
  }

  async findAllClubStats(seasonId: number, careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const season = await this.repo.findById(seasonId, careerId);

    if (!season) throw new SeasonNotFoundException();

    const stats = await this.repo.findAllClubStats(seasonId, careerId);

    return stats.map((c) => SeasonMapper.clubSeasonStatsToResponse(c));
  }

  async findCurrentSeason(careerId: number, userId: number) {
    await this.careerAccessService.assertExists(careerId, userId);

    const season = await this.repo.findCurrentSeason(careerId);

    if (!season) throw new SeasonNotFoundException();

    return SeasonMapper.toResponse(season);
  }
}

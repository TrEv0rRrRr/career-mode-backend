import { Injectable } from '@nestjs/common';
import { ClubsService } from '../clubs/clubs.service.ts';
import { CareerAccessService } from './career-access.service.ts';
import { CareersRepository } from './careers.repository.ts';
import { CreateCareerDto } from './dto/create-career.dto.ts';
import { CareerNotFoundException } from './exceptions/career-not-found.exception.ts';

@Injectable()
export class CareersService {
  constructor(
    private repo: CareersRepository,
    private clubsService: ClubsService,
    private careerAccessService: CareerAccessService,
  ) {}

  findCurrentCareer(userId: number) {
    return this.repo.findCurrentCareer(userId);
  }

  async findCurrentCareerByClubId(clubId: number, userId: number) {
    await this.clubsService.findClubById(clubId);

    return this.repo.findCurrentCareerByClubId(clubId, userId);
  }

  findCareers(userId: number) {
    return this.repo.findAll(userId);
  }

  async findCareerById(id: number, userId: number) {
    return this.careerAccessService.assertExists(id, userId);
  }

  async createCareer(data: CreateCareerDto, userId: number) {
    await this.clubsService.findClubById(data.clubId);

    return this.repo.create(data, userId);
  }

  async completeCurrentCareer(userId: number) {
    const currentCareer = await this.findCurrentCareer(userId);

    if (!currentCareer) throw new CareerNotFoundException();

    return this.repo.completeCurrentCareer(currentCareer.id, userId);
  }

  async completeCareer(careerId: number, userId: number) {
    await this.findCareerById(careerId, userId);

    return this.repo.completeCareer(careerId, userId);
  }

  async deleteCareer(id: number, userId: number) {
    await this.findCareerById(id, userId);

    return this.repo.delete(id, userId);
  }
}

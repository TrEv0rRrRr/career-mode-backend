import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreateSeasonDto } from './dto/create-season.dto.ts';
import { SeasonsRepositoryContract } from './interfaces/seasons.repository.contract.ts';

const seasonInclude = {
  transfers: {
    include: {
      player: true,
      fromClub: true,
      toClub: true,
    },
  },
  clubSeasonStats: {
    include: {
      club: true,
    },
  },
  competitionEditions: {
    include: {
      competition: true,
      winnerClub: true,
      winnerNationalTeam: true,
    },
  },
} as const;

export type SeasonWithRelations = Prisma.SeasonGetPayload<{
  include: typeof seasonInclude;
}>;
@Injectable()
export class SeasonsRepository implements SeasonsRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findAll(careerId: number) {
    return this.prisma.season.findMany({
      where: { careerId },
      include: seasonInclude,
    });
  }

  findById(id: number, careerId: number) {
    return this.prisma.season.findFirst({
      where: { id, careerId },
      include: seasonInclude,
    });
  }

  findCurrentSeason(careerId: number) {
    return this.prisma.season.findFirst({
      where: {
        careerId,
        completed: false,
      },
      include: seasonInclude,
    });
  }

  findByCode(code: string, careerId: number) {
    return this.prisma.season.findFirst({
      where: { code, careerId },
      include: seasonInclude,
    });
  }

  create(careerId: number, data: CreateSeasonDto) {
    const [firstYear, secondYear] = data.code.split('/');

    return this.prisma.season.create({
      data: {
        ...data,
        careerId,
        startDate: new Date(`${firstYear}-07-01`),
        endDate: new Date(`${secondYear}-06-30`),
        completed: false,
      },
    });
  }

  completeCurrentSeason(seasonId: number, careerId: number) {
    return this.prisma.season.updateMany({
      where: {
        id: seasonId,
        careerId,
      },
      data: {
        completed: true,
      },
    });
  }

  delete(id: number, careerId: number) {
    return this.prisma.season.deleteMany({
      where: { id, careerId },
    });
  }

  findAllClubStats(seasonId: number, careerId: number) {
    return this.prisma.clubSeasonStats.findMany({
      where: { seasonId, season: { careerId } },
      include: { club: true },
    });
  }
}

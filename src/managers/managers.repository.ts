import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreateManagerDto } from './dto/create-manager.dto.ts';
import { UpdateManagerDto } from './dto/update-manager.dto.ts';
import { ManagersRepositoryContract } from './interfaces/managers.repository.contract.ts';

@Injectable()
export class ManagersRepository implements ManagersRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findById(id: number) {
    return this.prisma.manager.findUnique({
      where: { id },
    });
  }

  findAll() {
    return this.prisma.manager.findMany();
  }

  findByName(name: string) {
    return this.prisma.manager.findFirst({
      where: { name },
    });
  }

  create(data: CreateManagerDto) {
    return this.prisma.manager.create({
      data,
    });
  }

  createMany(data: CreateManagerDto[]) {
    return this.prisma.$transaction(async (tx) => {
      return tx.manager.createMany({ data });
    });
  }

  update(id: number, data: UpdateManagerDto) {
    return this.prisma.manager.update({ where: { id }, data });
  }

  delete(id: number) {
    return this.prisma.manager.delete({ where: { id } });
  }

  // ! Manager Club Queries

  findManagerCurrentClub(managerId: number, careerId: number) {
    return this.prisma.careerManagerClub.findFirst({
      where: {
        managerId,
        careerId,
        isActive: true,
      },
      include: {
        club: true,
      },
    });
  }

  findManagerClubHistory(managerId: number, careerId: number) {
    return this.prisma.careerManagerClub.findMany({
      where: {
        managerId,
        careerId,
      },
      include: {
        club: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  // ! Manager National Club Queries

  findManagerCurrentNationalTeam(managerId: number, careerId: number) {
    return this.prisma.careerManagerNationalTeam.findFirst({
      where: {
        managerId,
        careerId,
        isActive: true,
      },
      include: {
        nationalTeam: true,
      },
    });
  }

  findManagerNationalTeamHistory(managerId: number, careerId: number) {
    return this.prisma.careerManagerNationalTeam.findMany({
      where: {
        managerId,
        careerId,
      },
      include: {
        nationalTeam: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  // ! Career Manager Queries
  findCareerManager(careerManagerId: number, careerId: number) {
    return this.prisma.careerManager.findUnique({
      where: {
        id: careerManagerId,
        careerId,
      },
    });
  }

  findCareerManagerCurrentClub(careerManagerId: number, careerId: number) {
    return this.prisma.careerManagerClub.findFirst({
      where: {
        careerManagerId,
        careerId,
        isActive: true,
      },
      include: {
        club: true,
      },
    });
  }

  findCareerManagerClubHistory(careerManagerId: number, careerId: number) {
    return this.prisma.careerManagerClub.findMany({
      where: {
        careerManagerId,
        careerId,
        isActive: true,
      },
      include: {
        club: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  findCareerManagerCurrentNationalTeam(
    careerManagerId: number,
    careerId: number,
  ) {
    return this.prisma.careerManagerNationalTeam.findFirst({
      where: {
        careerManagerId,
        careerId,
        isActive: true,
      },
      include: {
        nationalTeam: true,
      },
    });
  }

  findCareerManagerNationalTeamHistory(
    careerManagerId: number,
    careerId: number,
  ) {
    return this.prisma.careerManagerNationalTeam.findMany({
      where: {
        careerManagerId,
        careerId,
        isActive: true,
      },
      include: {
        nationalTeam: true,
      },
      orderBy: {
        startDate: 'desc',
      },
    });
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreateCareerDto } from './dto/create-career.dto.ts';
import { CareersRepositoryContract } from './interfaces/careers.repository.contract.ts';

@Injectable()
export class CareersRepository implements CareersRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findById(id: number, userId: number) {
    return this.prisma.career.findFirst({
      where: {
        id,
        userId,
      },
    });
  }

  findAll(userId: number) {
    return this.prisma.career.findMany({
      where: {
        userId,
      },
    });
  }

  create(data: CreateCareerDto, userId: number) {
    return this.prisma.career.create({
      data: {
        ...data,
        startDate: new Date(),
        endDate: null,
        completed: false,
        userId,
      },
    });
  }

  completeCareer(careerId: number, userId: number) {
    return this.prisma.career.updateMany({
      where: {
        id: careerId,
        userId,
        completed: false,
      },
      data: {
        endDate: new Date(),
        completed: true,
      },
    });
  }

  delete(id: number, userId: number) {
    return this.prisma.career.deleteMany({
      where: {
        id,
        userId,
      },
    });
  }
}

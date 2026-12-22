import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.ts';
import { PositionsRepositoryContract } from './interfaces/positions.repository.contract.ts';

@Injectable()
export class PositionsRepository implements PositionsRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.position.findMany();
  }
}

import { Position } from '@prisma/client';

export interface PositionsRepositoryContract {
  findAll(): Promise<Position[]>;
}

import { User } from '@prisma/client';

export interface UsersRepositoryContract {
  findById(userId: number): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  createUser(email: string, passwordHash: string): Promise<unknown>;
  changePassword(email: string, passwordHash: string): Promise<unknown>;
}

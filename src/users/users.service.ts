import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository.ts';

@Injectable()
export class UsersService {
  constructor(private repo: UsersRepository) {}

  async findUserByEmail(email: string) {
    return this.repo.findByEmail(email);
  }

  async createUser(email: string, passwordHash: string) {
    return this.repo.createUser({
      email,
      passwordHash,
    });
  }
}

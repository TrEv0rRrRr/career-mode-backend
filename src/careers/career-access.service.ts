import { Injectable } from '@nestjs/common';
import { CareerNotFoundException } from './exceptions/career-not-found.exception.ts';
import { CareersRepository } from './careers.repository.ts';

@Injectable()
export class CareerAccessService {
  constructor(private readonly careersRepository: CareersRepository) {}

  async assertExists(id: number, userId: number) {
    const career = await this.careersRepository.findById(id, userId);

    if (!career) throw new CareerNotFoundException();

    return career;
  }
}

import { Injectable } from '@nestjs/common';
import { Confederation } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.ts';
import { CreateCountryDto } from './dto/create-country.dto.ts';
import { CountriesRepositoryContract } from './interfaces/countries.repository.contract.ts';

@Injectable()
export class CountriesRepository implements CountriesRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findAllCountries() {
    return this.prisma.country.findMany();
  }

  findByConfederation(confederation: Confederation) {
    return this.prisma.country.findMany({
      where: {
        confederation,
      },
    });
  }

  findCountryById(countryId: number) {
    return this.prisma.country.findUnique({
      where: {
        id: countryId,
      },
    });
  }

  findCountryByName(name: string) {
    return this.prisma.country.findUnique({
      where: {
        name,
      },
    });
  }

  findCountryByISOCode(isoCode: string) {
    return this.prisma.country.findUnique({
      where: {
        code: isoCode,
      },
    });
  }

  // ! Dev only

  createManyCountries(data: CreateCountryDto[], confederation: Confederation) {
    const createManyData = data.map((c) => ({
      ...c,
      confederation,
    }));

    return this.prisma.country.createMany({
      data: createManyData,
    });
  }
}

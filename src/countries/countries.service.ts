import { ConflictException, Injectable } from '@nestjs/common';
import { Confederation } from '@prisma/client';
import { CountriesRepository } from './countries.repository.ts';
import { CreateCountryDto } from './dto/create-country.dto.ts';
import { CountryNotFoundException } from './exceptions/country-not-found.exception.ts';

@Injectable()
export class CountriesService {
  constructor(private repo: CountriesRepository) {}

  findAllCountries() {
    return this.repo.findAllCountries();
  }

  findByConfederation(confederation: Confederation) {
    return this.repo.findByConfederation(confederation);
  }

  async findCountryById(countryId: number) {
    const country = await this.repo.findCountryById(countryId);

    if (!country) throw new CountryNotFoundException();

    return country;
  }

  async findCountryByName(name: string) {
    const country = await this.repo.findCountryByName(name);

    if (!country) throw new CountryNotFoundException();

    return country;
  }

  async findCountryByISOCode(isoCode: string) {
    const country = await this.repo.findCountryByISOCode(isoCode);

    if (!country) throw new CountryNotFoundException();

    return country;
  }

  // ! Dev only
  async createManyCountries(
    data: CreateCountryDto[],
    confederation: Confederation,
  ) {
    const countries = data.map((country) => country.name);

    const existingCountries = await Promise.all(
      countries.map((name) => this.repo.findCountryByName(name)),
    );

    const isFullOfNulls = !existingCountries.every(
      (country) => country === null,
    );

    if (isFullOfNulls)
      throw new ConflictException("There's a country that already exists");

    return this.repo.createManyCountries(data, confederation);
  }
}

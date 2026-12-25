import { Confederation, Country } from '@prisma/client';
import { CreateCountryDto } from '../dto/create-country.dto.ts';

export interface CountriesRepositoryContract {
  findAllCountries(): Promise<Country[]>;

  findByConfederation(confederation: Confederation): Promise<Country[]>;

  findCountryById(countryId: number): Promise<Country | null>;

  findCountryByName(name: string): Promise<Country | null>;

  findCountryByISOCode(isoCode: string): Promise<Country | null>;

  createManyCountries(
    data: CreateCountryDto[],
    confederation: Confederation,
  ): Promise<unknown>;
}

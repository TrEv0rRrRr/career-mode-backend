import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseArrayPipe,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { Confederation, UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
import { CountriesService } from './countries.service.ts';
import { CountryQueryDto } from './dto/country-query.dto.ts';
import { CreateCountryDto } from './dto/create-country.dto.ts';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Get()
  @ApiOperation({
    summary: 'Gets all countries or filters them by confederation',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Countries retrieved',
  })
  @ApiQuery({
    name: 'confederation',
    required: false,
    enum: Confederation,
    description: 'Filter countries by confederation',
  })
  getCountries(@Query() query: CountryQueryDto) {
    if (query.confederation)
      return this.countriesService.findByConfederation(query.confederation);

    return this.countriesService.findAllCountries();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a country by its id',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Country retrieved',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Country not found',
  })
  getCountryById(@Param('id', ParseIntPipe) id: number) {
    return this.countriesService.findCountryById(id);
  }

  @Get('name/:name')
  @ApiOperation({ summary: 'Get a country by its name' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Country retrieved',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Country not found',
  })
  getCountryByName(@Param('name') name: string) {
    return this.countriesService.findCountryByName(name);
  }

  @Get('code/:isoCode')
  @ApiOperation({ summary: 'Get a country by its ISO Code' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Country retrieved',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Country not found',
  })
  getCountryByISOCodes(@Param('isoCode') isoCode: string) {
    return this.countriesService.findCountryByISOCode(isoCode);
  }

  // ! Dev only
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('create/many')
  @ApiOperation({ summary: 'Create as many countries as you want. Dev only!' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Country created successfully',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "There's a country that already exists",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Confederation is required',
  })
  @ApiQuery({
    name: 'confederation',
    required: true,
    enum: Confederation,
    description: 'The confederation where the country belongs',
  })
  @ApiBody({ type: [CreateCountryDto] })
  createManyCountries(
    @Body(new ParseArrayPipe({ items: CreateCountryDto }))
    data: CreateCountryDto[],
    @Query() query: CountryQueryDto,
  ) {
    if (query.confederation)
      return this.countriesService.createManyCountries(
        data,
        query.confederation,
      );
    else throw new BadRequestException('Confederation is required');
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseArrayPipe,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
import { CreateStadiumDto } from './dto/create-stadium.dto.ts';
import { UpdateStadiumDto } from './dto/update-stadium.dto.ts';
import { StadiumsService } from './stadiums.service.ts';

@Controller('stadiums')
export class StadiumsController {
  constructor(private readonly stadiumsService: StadiumsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all stadiums' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the stadiums',
  })
  getAllStadiums() {
    return this.stadiumsService.findStadiums();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a stadium by its id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the stadium',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Stadium not found',
  })
  getStadiumById(@Param('id', ParseIntPipe) id: number) {
    return this.stadiumsService.findStadiumById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('create-many')
  @ApiOperation({ summary: 'Create as many stadiums as you want' })
  @ApiBody({ type: [CreateStadiumDto] })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Stadiums created!',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "There's a stadium with that name already",
  })
  createManyStadiums(
    @Body(new ParseArrayPipe({ items: CreateStadiumDto }))
    data: CreateStadiumDto[],
  ) {
    return this.stadiumsService.createManyStadiums(data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Update a stadium' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Stadium updated',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Stadium not found',
  })
  updateStadium(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateStadiumDto,
  ) {
    return this.stadiumsService.updateStadium(id, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a stadium' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Stadium deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Stadium not found',
  })
  deleteStadium(@Param('id', ParseIntPipe) id: number) {
    return this.stadiumsService.deleteStadium(id);
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
import { CreateSeasonDto } from './dto/create-season.dto.ts';
import { SeasonResponseDto } from './dto/response/season-response.dto.ts';
import { SeasonsService } from './seasons.service.ts';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('seasons')
export class SeasonsController {
  constructor(private readonly seasonsService: SeasonsService) {}

  @Get(':careerId')
  @ApiOperation({ summary: 'Get all seasons' })
  @ApiOkResponse({
    type: [SeasonResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the seasons',
  })
  getAllSeasons(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
  ) {
    return this.seasonsService.findSeasons(careerId, req.user!.userId);
  }

  @Get(':careerId/current')
  @ApiOperation({ summary: 'Get the current season' })
  @ApiOkResponse({
    type: [SeasonResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Get the season',
  })
  getCurrentSeason(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
  ) {
    return this.seasonsService.findCurrentSeason(careerId, req.user!.userId);
  }

  @Get(':careerId/season/:id')
  @ApiOperation({ summary: 'Get a season by its id' })
  @ApiOkResponse({
    type: SeasonResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the season',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Season not found',
  })
  getSeasonById(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.seasonsService.findSeasonById(id, careerId, req.user!.userId);
  }

  @Get(':careerId/code/:code')
  @ApiOperation({ summary: 'Get a season by its code' })
  @ApiOkResponse({
    type: SeasonResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the season',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Season not found',
  })
  getSeasonByYear(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('code') code: string,
  ) {
    return this.seasonsService.findSeasonByCode(
      code,
      careerId,
      req.user!.userId,
    );
  }

  @Roles(UserRole.ADMIN)
  @Post(':careerId')
  @ApiOperation({ summary: 'Create a season' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Season created!',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'There is a season with that name already',
  })
  createSeason(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Body() data: CreateSeasonDto,
  ) {
    return this.seasonsService.createSeason(careerId, req.user!.userId, data);
  }

  @Patch(':careerId/current/complete')
  @ApiOperation({ summary: 'Complete the current season' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Season completed successfully!',
  })
  completeCurrentSeason(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
  ) {
    return this.seasonsService.completeCurrentSeason(
      careerId,
      req.user!.userId,
    );
  }

  @Roles(UserRole.ADMIN)
  @Delete(':careerId/season/:id')
  @ApiOperation({ summary: 'Delete a season' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Season deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Season not found',
  })
  deleteSeason(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.seasonsService.deleteSeason(id, careerId, req.user!.userId);
  }

  @Get(':careerId/season/:id/team-stats')
  @ApiOperation({ summary: 'Get the stats of all teams for the given season' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Teams stats found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Season not found',
  })
  getAllTeamStats(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.seasonsService.findAllClubStats(id, careerId, req.user!.userId);
  }
}

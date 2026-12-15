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
import { ApiOkResponse, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { CreateSeasonDto } from './dto/create-season.dto.ts';
import { SeasonResponseDto } from './dto/response/season-response.dto.ts';
import { SeasonsService } from './seasons.service.ts';

@Controller('seasons')
@UseGuards(JwtAuthGuard)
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
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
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
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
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
    @Param('id', ParseIntPipe) id: number,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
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
    @Param('code') code: string,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
  ) {
    return this.seasonsService.findSeasonByCode(
      code,
      careerId,
      req.user!.userId,
    );
  }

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
    @Body() data: CreateSeasonDto,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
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
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
  ) {
    return this.seasonsService.completeCurrentSeason(
      careerId,
      req.user!.userId,
    );
  }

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
    @Param('id', ParseIntPipe) id: number,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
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
    @Param('id', ParseIntPipe) id: number,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Req() req: Request,
  ) {
    return this.seasonsService.findAllClubStats(id, careerId, req.user!.userId);
  }
}

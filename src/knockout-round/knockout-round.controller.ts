import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { CreateKnockoutRoundPairingsDto } from './dto/create-knockout-pairing.dto.ts';
import { CreateKnockoutRoundQueryDto } from './dto/create-knockout-round-query.dto.ts';
import { CreateKnockoutRoundDto } from './dto/create-knockout-round.dto.ts';
import { KnockoutRoundQueryDto } from './dto/knockout-round-query.dto.ts';
import { KnockoutRoundType } from './enums/KnockoutRoundType.ts';
import { KnockoutRoundService } from './knockout-round.service.ts';

@Controller('knockout-round')
@UseGuards(JwtAuthGuard)
export class KnockoutRoundController {
  constructor(private readonly knockoutRoundService: KnockoutRoundService) {}

  @Get(':careerId/:id')
  @ApiOperation({
    summary: 'Gets a knockout round by its id',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the knockout round',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Knockout round not found',
  })
  getKnockoutRoundById(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.knockoutRoundService.findKnockoutRoundById(
      id,
      careerId,
      req.user!.userId,
    );
  }

  @Get(':careerId/competitionEdition/:competitionEditionId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Gets a knockout round by its round and competition edition id',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the knockout round',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Knockout round not found',
  })
  @ApiQuery({
    name: 'type',
    required: true,
    enum: KnockoutRoundType,
    description: 'Filter knockouts by round',
  })
  getKnockoutRoundByTypeAndCompetitionEditionId(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('competitionEditionId', ParseIntPipe) competitionEditionId: number,
    @Query() query: KnockoutRoundQueryDto,
  ) {
    return this.knockoutRoundService.findKnockoutRoundByTypeAndCompetitionEditionId(
      competitionEditionId,
      query.type,
      careerId,
      req.user!.userId,
    );
  }

  @Post(':careerId/create')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Creates a knockout round',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Knockout round created!',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'You are creating knockout rounds, not league matches nor matches for a group stage',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      "They can't be more or less than 32 qualified participants for a round of 32.",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      "They can't be more or less than 16 qualified participants for a round of 16.",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      "They can't be more or less than 8 qualified participants for the quarterfinals.",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      "They can't be more or less than 4 qualified participants for the semifinals.",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      "They can't be more or less than 2 qualified participants for the third place match or the final.",
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description:
      'There is a club that is not participating in this competition edition',
  })
  @ApiQuery({
    name: 'type',
    required: true,
    enum: KnockoutRoundType,
    description:
      'Select the type of matches to be created for this knockout round',
  })
  createKnockoutRound(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Body() data: CreateKnockoutRoundDto,
    @Query() query: CreateKnockoutRoundQueryDto,
  ) {
    return this.knockoutRoundService.createKnockoutRound(
      data,
      query.type,
      careerId,
      req.user!.userId,
    );
  }

  @Post(':careerId/:knockoutRoundId/pairings')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Generate the matches for a knockout round',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Knockout round matches created!',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'This knockout round is completed, try creating a new one',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "There's a pairing with two equal participants",
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'A participant cannot participate in multiple pairings',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "There are participants that aren't qualified for this round",
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'The ties have already been generated for this knockout.',
  })
  generateKnockoutRoundMatches(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('knockoutRoundId', ParseIntPipe) knockoutRoundId: number,
    @Body() data: CreateKnockoutRoundPairingsDto,
  ) {
    return this.knockoutRoundService.generateKnockoutRoundMatches(
      knockoutRoundId,
      data,
      careerId,
      req.user!.userId,
    );
  }

  @Patch(':careerId/complete/:id')
  @ApiOperation({
    summary: 'Sets a knockout round as completed',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Knockout round completed!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Knockout round not found',
  })
  completeKnockoutRound(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.knockoutRoundService.completeKnockoutRound(
      id,
      careerId,
      req.user!.userId,
    );
  }
}

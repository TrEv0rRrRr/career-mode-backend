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
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
import { CreatePlayerDto } from './dto/player/create-player.dto.ts';
import { UpdatePlayerDto } from './dto/player/update-player.dto.ts';
import { AssignPositionsDto } from './dto/positions/assign-positions.dto.ts';
import { UpdatePlayerPositionDto } from './dto/positions/update-player-position.dto.ts';
import {
  PlayerClubsResponseDto,
  PlayerPositionsResponseDto,
  PlayerResponseDto,
} from './dto/response/player-response.dto.ts';
import { PlayersService } from './players.service.ts';

@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}
  // ! Player Endpoints

  @Get()
  @ApiOperation({ summary: 'Get all players' })
  @ApiOkResponse({
    type: [PlayerResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the players',
  })
  getAllPlayers() {
    return this.playersService.findPlayers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a player by its id' })
  @ApiOkResponse({
    type: PlayerResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the player',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  getPlayerById(@Param('id', ParseIntPipe) id: number) {
    return this.playersService.findPlayerById(id);
  }

  @Get('name/:name')
  @ApiOperation({ summary: 'Get a player by its name' })
  @ApiOkResponse({
    type: PlayerResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the player',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  getPlayerByName(@Param('name') name: string) {
    return this.playersService.findPlayerByName(name);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('/many')
  @ApiOperation({ summary: 'Create as many players as you want' })
  @ApiBody({ type: [CreatePlayerDto] })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Player created!',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "There's a player with that name already",
  })
  createManyPlayers(
    @Body(new ParseArrayPipe({ items: CreatePlayerDto }))
    data: CreatePlayerDto[],
  ) {
    return this.playersService.createManyPlayers(data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Update a player' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Player updated',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  updatePlayer(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdatePlayerDto,
  ) {
    return this.playersService.updatePlayer(id, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a player' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Player deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  deletePlayer(@Param('id', ParseIntPipe) id: number) {
    return this.playersService.deletePlayer(id);
  }

  // ! Player Position Endpoints

  @Get(':playerId/positions')
  @ApiOperation({ summary: "Get all player's position" })
  @ApiOkResponse({
    type: [PlayerPositionsResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Player positions found!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  getAllPlayerPositions(@Param('playerId', ParseIntPipe) playerId: number) {
    return this.playersService.findPlayerPositions(playerId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post(':playerId/positions')
  @ApiOperation({ summary: 'Assign positions to a player' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Positions assigned!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  assignPlayerPositions(
    @Param('playerId', ParseIntPipe) playerId: number,
    @Body() data: AssignPositionsDto,
  ) {
    return this.playersService.assignPositions(playerId, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put(':playerId/positions')
  @ApiOperation({ summary: "Updates all player's position" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Player positions replaced!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  @ApiBody({
    schema: {
      example: [
        {
          positionId: 11,
          isPrimary: true,
        },
        {
          positionId: 9,
          isPrimary: false,
        },
      ],
    },
  })
  replacePlayerPositions(
    @Param('playerId', ParseIntPipe) playerId: number,
    @Body() data: AssignPositionsDto[],
  ) {
    return this.playersService.replacePlayerPositions(playerId, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':playerId/positions/:positionId')
  @ApiOperation({ summary: "Update a player's position assignment" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Player position updated!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  updatePlayerPosition(
    @Param('playerId', ParseIntPipe) playerId: number,
    @Param('positionId', ParseIntPipe) positionId: number,
    @Body() data: UpdatePlayerPositionDto,
  ) {
    return this.playersService.updatePlayerPosition(playerId, positionId, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':playerId/positions/:positionId')
  @ApiOperation({ summary: "Deletes a player's position" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Player position deleted!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  deletePlayerPosition(
    @Param('playerId', ParseIntPipe) playerId: number,
    @Param('positionId', ParseIntPipe) positionId: number,
  ) {
    return this.playersService.deletePlayerPosition(playerId, positionId);
  }

  // ! Player Club Endpoints

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:playerId/clubs/history')
  @ApiOperation({ summary: "Get a player's clubs history" })
  @ApiOkResponse({
    type: [PlayerClubsResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Player clubs found!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  getAllPlayerClubs(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('playerId', ParseIntPipe) playerId: number,
  ) {
    return this.playersService.findPlayerClubHistory(
      playerId,
      careerId,
      req.user!.userId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:playerId/current')
  @ApiOperation({ summary: "Get a player's current club" })
  @ApiOkResponse({
    type: [PlayerClubsResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Club found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'This player is not playing for a club currently',
  })
  getPlayerCurrentClub(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('playerId', ParseIntPipe) playerId: number,
  ) {
    return this.playersService.findCurrentClub(
      playerId,
      careerId,
      req.user!.userId,
    );
  }

  // ! Player season stats Endpoints
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:playerId/stats')
  @ApiOperation({ summary: "Get the player's stats from all seasons" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Stats retrieved!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  getPlayerSeasonStats(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('playerId', ParseIntPipe) playerId: number,
  ) {
    return this.playersService.findPlayerSeasonStats(
      playerId,
      careerId,
      req.user!.userId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:playerId/club/:clubId/stats/:seasonId')
  @ApiOperation({
    summary: "Get the player's stats from a specific club of a specific season",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Stats retrieved!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Club not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Season not found',
  })
  getPlayerClubSeasonStats(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('playerId', ParseIntPipe) playerId: number,
    @Param('clubId', ParseIntPipe) clubId: number,
    @Param('seasonId', ParseIntPipe) seasonId: number,
  ) {
    return this.playersService.findPlayerClubSeasonStats(
      careerId,
      req.user!.userId,
      playerId,
      clubId,
      seasonId,
    );
  }

  // ! Player NT Endpoints
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:playerId/national-team/call-up/history')
  @ApiOperation({
    summary: "Get the player's call-up history",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'History retrieved!',
  })
  getPlayerCallUpHistory(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('playerId', ParseIntPipe) playerId: number,
  ) {
    return this.playersService.findPlayerCallUpHistory(
      playerId,
      careerId,
      req.user!.userId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:playerId/national-team/call-up/current')
  @ApiOperation({
    summary: "Get the player's current call up",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Call Up retrieved!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  getPlayerCurrentCallUp(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('playerId', ParseIntPipe) playerId: number,
  ) {
    return this.playersService.findPlayerCurrentCallUp(
      careerId,
      req.user!.userId,
      playerId,
    );
  }
}

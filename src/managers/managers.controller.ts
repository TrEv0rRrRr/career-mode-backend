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
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { CreateManagerDto } from './dto/create-manager.dto.ts';
import { UpdateManagerDto } from './dto/update-manager.dto.ts';
import { ManagersService } from './managers.service.ts';

@Controller('managers')
export class ManagersController {
  constructor(private readonly managersService: ManagersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all managers' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the managers',
  })
  getAllManagers() {
    return this.managersService.findManagers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a manager by its id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the manager',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  getManagerById(@Param('id', ParseIntPipe) id: number) {
    return this.managersService.findManagerById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a manager' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Manager created!',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'There is a manager with that name already',
  })
  createManager(@Body() data: CreateManagerDto) {
    return this.managersService.createManager(data);
  }

  @Post('create-many')
  @ApiOperation({ summary: 'Create as many managers as you want' })
  @ApiBody({ type: [CreateManagerDto] })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Manager created!',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "There's a manager with that name already",
  })
  createManyManagers(
    @Body(new ParseArrayPipe({ items: CreateManagerDto }))
    data: CreateManagerDto[],
  ) {
    return this.managersService.createManyManagers(data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a manager' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Manager updated',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  updateManager(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateManagerDto,
  ) {
    return this.managersService.updateManager(id, data);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a manager' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Manager deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  deleteManager(@Param('id', ParseIntPipe) id: number) {
    return this.managersService.deleteManager(id);
  }

  // ! Manager Club Endpoints
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:managerId/clubs/current')
  @ApiOperation({ summary: "Get a manager's current club" })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  getManagerCurrentClub(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('managerId', ParseIntPipe) managerId: number,
  ) {
    return this.managersService.findManagerClubHistory(
      managerId,
      careerId,
      req.user!.userId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:managerId/clubs/history')
  @ApiOperation({ summary: "Get a manager's club history" })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  getManagerClubHistory(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('managerId', ParseIntPipe) managerId: number,
  ) {
    return this.managersService.findManagerClubHistory(
      managerId,
      careerId,
      req.user!.userId,
    );
  }

  // ! Manager National Club Endpoints
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:managerId/national-teams/current')
  @ApiOperation({ summary: "Get a manager's current national team" })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  getManagerCurrentNationalClub(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('managerId', ParseIntPipe) managerId: number,
  ) {
    return this.managersService.findManagerNationalTeamHistory(
      managerId,
      careerId,
      req.user!.userId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':careerId/:managerId/national-teams/history')
  @ApiOperation({ summary: "Get a manager's national team history" })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Manager not found',
  })
  getManagerNationalClubHistory(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('managerId', ParseIntPipe) managerId: number,
  ) {
    return this.managersService.findManagerNationalTeamHistory(
      managerId,
      careerId,
      req.user!.userId,
    );
  }
}

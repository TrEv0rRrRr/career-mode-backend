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
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
import { CareersService } from './careers.service.ts';
import { CreateCareerDto } from './dto/create-career.dto.ts';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('careers')
export class CareersController {
  constructor(private readonly careersService: CareersService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all careers',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the careers',
  })
  getAllCareers(@Req() req: Request) {
    return this.careersService.findCareers(req.user!.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a career by its id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the career',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Career not found',
  })
  getCareerById(@Req() req: Request, @Param('id', ParseIntPipe) id: number) {
    return this.careersService.findCareerById(id, req.user!.userId);
  }

  @Patch(':careerId/complete')
  @ApiOperation({ summary: 'Complete a career' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the career',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Career not found',
  })
  completeCareer(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
  ) {
    return this.careersService.completeCareer(careerId, req.user!.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a career' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Career created!',
  })
  createCareer(@Req() req: Request, @Body() createCareerDto: CreateCareerDto) {
    return this.careersService.createCareer(createCareerDto, req.user!.userId);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a career' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Career deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Career not found',
  })
  deleteCareer(@Req() req: Request, @Param('id', ParseIntPipe) id: number) {
    return this.careersService.deleteCareer(id, req.user!.userId);
  }
}

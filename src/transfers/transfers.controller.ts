import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { TransferType, UserRole } from '@prisma/client';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.ts';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/guards/roles.guard.ts';
import { CreateTransferDto } from './dto/create-transfer.dto.ts';
import {
  TransferTypeOptionalQueryDto,
  TransferTypeRequiredQueryDto,
} from './dto/transfer-query.dto.ts';
import { TransfersService } from './transfers.service.ts';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Get(':careerId')
  @ApiOperation({
    summary: 'Gets all transfers or filters them by type',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gets the transfers',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: TransferType,
    description: 'Filter transfers by type',
  })
  getTransfers(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Query() query: TransferTypeOptionalQueryDto,
  ) {
    if (query.type)
      return this.transfersService.findTransfersByType(
        query.type,
        careerId,
        req.user!.userId,
      );

    return this.transfersService.findTransfers(careerId, req.user!.userId);
  }

  @Post(':careerId')
  @ApiOperation({ summary: 'Completes a new transfer' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Transfer completed',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Player not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Team not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Season not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The transfer fee cannot be negative',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The selling club cannot be the same as the buying club',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'The player is not currently playing for the specified selling club.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The player is not currently registered with any club.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The player already belongs to a club.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'The transfer date must be within the selected season.',
  })
  @ApiQuery({
    name: 'type',
    required: true,
    enum: TransferType,
    description: 'Select the transfer type',
  })
  completeTransfer(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Body() data: CreateTransferDto,
    @Query() query: TransferTypeRequiredQueryDto,
  ) {
    return this.transfersService.completeTransfer(
      careerId,
      req.user!.userId,
      data,
      query.type,
    );
  }

  @Roles(UserRole.ADMIN)
  @Delete(':careerId/:transferId')
  @ApiOperation({ summary: 'Deletes a transfer. Development purposes only!' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Transfer deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Transfer not found',
  })
  deleteTransfer(
    @Req() req: Request,
    @Param('careerId', ParseIntPipe) careerId: number,
    @Param('transferId', ParseIntPipe) transferId: number,
  ) {
    return this.transfersService.deleteTransfer(
      transferId,
      careerId,
      req.user!.userId,
    );
  }
}

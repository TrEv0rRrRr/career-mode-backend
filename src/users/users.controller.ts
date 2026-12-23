import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.ts';
import { ChangePasswordDto } from './dto/change-password.dto.ts';
import { UsersService } from './users.service.ts';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':email')
  @ApiOperation({
    summary: 'Get a user by its email',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User retrieved!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  getUserByEmail(@Param('email') email: string) {
    return this.usersService.findByEmail(email);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('me/change')
  @ApiOperation({
    summary: 'Change your password',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Password changed!',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid password',
  })
  changePassword(@Req() req: Request, @Body() data: ChangePasswordDto) {
    return this.usersService.changePassword(req.user!.userId, data);
  }
}

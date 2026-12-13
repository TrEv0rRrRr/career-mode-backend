import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service.ts';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':email')
  getUserByEmail(@Param('email') email: string) {
    return this.usersService.findUserByEmail(email);
  }
}

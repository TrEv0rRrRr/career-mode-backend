import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service.ts';
import { LoginUserDto } from './dto/login-user.dto.ts';
import { RegisterUserDto } from './dto/register-user.dto.ts';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register a user',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User registered!',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'A user with that email already exists',
  })
  registerUser(@Body() data: RegisterUserDto) {
    return this.authService.registerUser(data);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Log-in',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login successful!',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid email or password',
  })
  loginUser(@Body() data: LoginUserDto) {
    return this.authService.loginUser(data);
  }
}

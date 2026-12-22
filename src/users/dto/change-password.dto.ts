import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsStrongPassword, MaxLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'm89o71263891ndfkjaGdf$',
    description: 'Your current password',
  })
  @IsNotEmpty()
  @IsStrongPassword({
    minLength: 10,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  @MaxLength(64)
  currentPassword!: string;

  @ApiProperty({
    example: 'm89o71263891ndfkjaGdf$',
    description: 'Your new password',
  })
  @IsNotEmpty()
  @IsStrongPassword({
    minLength: 10,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  @MaxLength(64)
  newPassword!: string;
}

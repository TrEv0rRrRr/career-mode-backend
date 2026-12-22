import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreatePasswordResetTokenDto {
  @ApiProperty({
    description: 'The user id',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  userId!: number;

  @ApiProperty({
    description: 'The token hash',
    example: '28im673tniwuofh7qy8nu$-.paosek1982312',
  })
  @IsString()
  @IsNotEmpty()
  tokenHash!: string;

  @ApiProperty({
    description: 'The date when the token expires',
    example: 1,
  })
  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  expiresAt!: Date;
}

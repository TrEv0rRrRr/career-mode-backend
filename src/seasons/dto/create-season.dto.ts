import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsSeasonYear } from '../../common/validators/is-season-year.validator.ts';

export class CreateSeasonDto {
  @ApiProperty({
    example: '2025/2026',
    description: 'This is a code for the season. It should be year1/year2.',
  })
  @IsSeasonYear()
  @IsNotEmpty()
  @IsString()
  @MaxLength(9)
  @MinLength(1)
  code!: string;

  @ApiProperty({
    example: 'Barça treble',
    description:
      'This is a little description of the season. Completely optional.',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

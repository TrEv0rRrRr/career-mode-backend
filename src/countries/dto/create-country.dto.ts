import { ApiProperty } from '@nestjs/swagger';
import {
  IsISO31661Alpha2,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCountryDto {
  @ApiProperty({
    example: 'Spain',
    description: "The country's name",
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  name!: string;

  @ApiProperty({
    example: 'ES',
    description: 'The ISO 3166-1 alpha-2 officially assigned country code',
  })
  @IsNotEmpty()
  @IsString()
  @IsISO31661Alpha2()
  code!: string;
}

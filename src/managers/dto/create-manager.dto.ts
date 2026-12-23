import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateManagerDto {
  @ApiProperty({
    example: 'Hansi Flick',
    description: 'The name of the manager',
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({
    example: '1965-06-02',
    description: 'The birthdate of the manager',
  })
  @Type(() => Date)
  @IsNotEmpty()
  @IsDate()
  birthDate!: Date;

  @ApiProperty({
    example: 3,
    description: 'The ID of the manager country',
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  countryId!: number;
}

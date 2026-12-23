import { Confederation } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class CountryQueryDto {
  @IsOptional()
  @IsEnum(Confederation)
  confederation?: Confederation;
}

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty } from 'class-validator';

export class RenewManagerContractDto {
  @ApiProperty({
    description: 'The date when the manager contract will finish',
    example: '2027-06-30',
  })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  endDate!: Date;
}

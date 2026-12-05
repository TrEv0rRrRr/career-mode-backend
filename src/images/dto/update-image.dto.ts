import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateImageDto {
  @ApiProperty({
    example: 'https://example.com/player-image.webp',
    description: 'The url of the image',
  })
  @IsNotEmpty()
  @IsString()
  url!: string;
}

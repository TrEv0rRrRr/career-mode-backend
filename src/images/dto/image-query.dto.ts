import { ImageEntityType } from '@prisma/client';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class ImageQueryDto {
  @IsNotEmpty()
  @IsEnum(ImageEntityType)
  entityType!: ImageEntityType;
}

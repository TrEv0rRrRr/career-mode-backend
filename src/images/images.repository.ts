import { ImageEntityType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.ts';
import { UpdateImageDto } from './dto/update-image.dto.ts';

export class ImagesRepository {
  constructor(private prisma: PrismaService) {}

  findEntityImage(entityId: number, entityType: ImageEntityType) {
    return this.prisma.image.findUnique({
      where: {
        entityType_entityId: {
          entityId,
          entityType,
        },
      },
    });
  }

  uploadImage(
    entityId: number,
    entityType: ImageEntityType,
    url: string,
    storageKey: string,
  ) {
    return this.prisma.image.create({
      data: {
        entityId,
        entityType,
        url,
        storageKey,
      },
    });
  }

  updateEntityImage(
    entityId: number,
    entityType: ImageEntityType,
    data: UpdateImageDto,
  ) {
    return this.prisma.image.update({
      where: {
        entityType_entityId: {
          entityId,
          entityType,
        },
      },
      data,
    });
  }

  deleteImage(entityId: number, entityType: ImageEntityType) {
    return this.prisma.image.delete({
      where: {
        entityType_entityId: {
          entityId,
          entityType,
        },
      },
    });
  }
}

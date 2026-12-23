import { Injectable } from '@nestjs/common';
import { ImageEntityType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.ts';
import { ImagesRepositoryContract } from './interfaces/images.repository.contract.ts';

@Injectable()
export class ImagesRepository implements ImagesRepositoryContract {
  constructor(private prisma: PrismaService) {}

  findImagesByEntity(entityType: ImageEntityType) {
    return this.prisma.image.findMany({
      where: {
        entityType,
      },
    });
  }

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

  upsertImage(
    entityId: number,
    entityType: ImageEntityType,
    url: string,
    storageKey: string,
  ) {
    return this.prisma.image.upsert({
      where: {
        entityType_entityId: {
          entityId,
          entityType,
        },
      },
      create: {
        entityId,
        entityType,
        url,
        storageKey,
      },
      update: {
        url,
        storageKey,
      },
    });
  }

  updateEntityImage(
    entityId: number,
    entityType: ImageEntityType,
    url: string,
    storageKey: string,
  ) {
    return this.prisma.image.update({
      where: {
        entityType_entityId: {
          entityId,
          entityType,
        },
      },
      data: {
        url,
        storageKey,
      },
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

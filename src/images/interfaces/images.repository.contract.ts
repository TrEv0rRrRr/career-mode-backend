import { Image, ImageEntityType } from '@prisma/client';

export interface ImagesRepositoryContract {
  findImagesByEntity(entityType: ImageEntityType): Promise<Image[]>;

  findEntityImage(
    entityId: number,
    entityType: ImageEntityType,
  ): Promise<Image | null>;

  upsertImage(
    entityId: number,
    entityType: ImageEntityType,
    url: string,
    storageKey: string,
  ): Promise<unknown>;

  updateEntityImage(
    entityId: number,
    entityType: ImageEntityType,
    url: string,
    storageKey: string,
  ): Promise<unknown>;

  deleteImage(entityId: number, entityType: ImageEntityType): Promise<unknown>;
}

import { ImageEntityType, PrismaClient } from '@prisma/client';
import { readFile } from 'node:fs/promises';

type ImageBackup = {
  id: number;
  entityType: ImageEntityType;
  entityId: number;
  url: string;
  storageKey: string;
  createdAt: string;
  updatedAt: string;
};

const prisma = new PrismaClient();

async function main() {
  const file = await readFile('images-backup.json', 'utf-8');
  const images = JSON.parse(file) as ImageBackup[];

  const result = await prisma.image.createMany({
    data: images.map((image) => ({
      ...image,
      createdAt: new Date(image.createdAt),
      updatedAt: new Date(image.updatedAt),
    })),
    skipDuplicates: true,
  });

  console.log(`Restored ${result.count} images successfully.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

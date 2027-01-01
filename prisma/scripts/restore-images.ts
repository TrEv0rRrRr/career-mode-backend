import { PrismaMariaDb } from '@prisma/adapter-mariadb';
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

const dbUrl = process.env.DATABASE_URL;

if (!dbUrl)
  throw new Error('DATABASE_URL is required to initialize the Client.');

const adapter = new PrismaMariaDb(dbUrl);

const prisma = new PrismaClient({ adapter });

async function main() {
  const file = await readFile('./images-backup.json', 'utf-8');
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

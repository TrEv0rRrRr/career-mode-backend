import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';
import { writeFile } from 'node:fs/promises';

const dbUrl = process.env.DATABASE_URL;

if (!dbUrl)
  throw new Error('DATABASE_URL is required to initialize the Client.');

const adapter = new PrismaMariaDb(dbUrl);

const prisma = new PrismaClient({ adapter });

async function main() {
  const images = await prisma.image.findMany({
    orderBy: {
      id: 'asc',
    },
  });

  await writeFile(
    './images-backup.json',
    JSON.stringify(images, null, 2),
    'utf-8',
  );

  console.log(`Exported ${images.length} images successfully.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

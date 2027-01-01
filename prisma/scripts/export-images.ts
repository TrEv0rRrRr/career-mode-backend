import { PrismaClient } from '@prisma/client';
import { writeFile } from 'node:fs/promises';

const prisma = new PrismaClient();

async function main() {
  const images = await prisma.image.findMany({
    orderBy: {
      id: 'asc',
    },
  });

  await writeFile(
    'images-backup.json',
    JSON.stringify(images, null, 2),
    'utf-8',
  );

  console.log(`Exported ${images.length} images successfully.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

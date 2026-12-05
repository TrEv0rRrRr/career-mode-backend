/*
  Warnings:

  - You are about to drop the column `createdAt` on the `image` table. All the data in the column will be lost.
  - You are about to drop the column `entityId` on the `image` table. All the data in the column will be lost.
  - You are about to drop the column `entityType` on the `image` table. All the data in the column will be lost.
  - You are about to drop the column `storageKey` on the `image` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `image` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[entity_type,entity_id]` on the table `image` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `entity_id` to the `image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entity_type` to the `image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `image` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `Image_entityType_entityId_key` ON `image`;

-- AlterTable
ALTER TABLE `image` DROP COLUMN `createdAt`,
    DROP COLUMN `entityId`,
    DROP COLUMN `entityType`,
    DROP COLUMN `storageKey`,
    DROP COLUMN `updatedAt`,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `entity_id` INTEGER NOT NULL,
    ADD COLUMN `entity_type` ENUM('PLAYER', 'CLUB', 'NATIONAL_TEAM', 'COMPETITION', 'STADIUM', 'MANAGER') NOT NULL,
    ADD COLUMN `storage_key` VARCHAR(191) NULL,
    ADD COLUMN `updated_at` DATETIME(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `image_entity_type_entity_id_key` ON `image`(`entity_type`, `entity_id`);

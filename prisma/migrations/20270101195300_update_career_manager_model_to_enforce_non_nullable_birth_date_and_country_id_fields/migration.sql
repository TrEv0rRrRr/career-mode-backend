/*
  Warnings:

  - Made the column `birth_date` on table `career_manager` required. This step will fail if there are existing NULL values in that column.
  - Made the column `country_id` on table `career_manager` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `career_manager` DROP FOREIGN KEY `career_manager_country_id_fkey`;

-- DropIndex
DROP INDEX `career_manager_country_id_fkey` ON `career_manager`;

-- AlterTable
ALTER TABLE `career_manager` MODIFY `birth_date` DATE NOT NULL,
    MODIFY `country_id` INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE `career_manager` ADD CONSTRAINT `career_manager_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

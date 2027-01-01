/*
  Warnings:

  - A unique constraint covering the columns `[manager_id,club_id,career_id,start_date]` on the table `career_manager_club` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[manager_id,national_team_id,career_id,start_date]` on the table `career_manager_national_team` will be added. If there are existing duplicate values, this will fail.
  - Made the column `end_date` on table `career_manager_club` required. This step will fail if there are existing NULL values in that column.
  - Made the column `end_date` on table `career_manager_national_team` required. This step will fail if there are existing NULL values in that column.
  - Made the column `end_date` on table `manager_club` required. This step will fail if there are existing NULL values in that column.
  - Made the column `end_date` on table `manager_national_team` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `career_manager_club` DROP FOREIGN KEY `career_manager_club_career_manager_id_fkey`;

-- DropForeignKey
ALTER TABLE `career_manager_national_team` DROP FOREIGN KEY `career_manager_national_team_career_manager_id_fkey`;

-- AlterTable
ALTER TABLE `career_manager_club` ADD COLUMN `is_active` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `manager_id` INTEGER NULL,
    MODIFY `career_manager_id` INTEGER NULL,
    MODIFY `end_date` DATE NOT NULL;

-- AlterTable
ALTER TABLE `career_manager_national_team` ADD COLUMN `is_active` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `manager_id` INTEGER NULL,
    MODIFY `career_manager_id` INTEGER NULL,
    MODIFY `end_date` DATE NOT NULL;

-- AlterTable
ALTER TABLE `manager_club` ADD COLUMN `is_active` BOOLEAN NOT NULL DEFAULT true,
    MODIFY `end_date` DATE NOT NULL;

-- AlterTable
ALTER TABLE `manager_national_team` ADD COLUMN `is_active` BOOLEAN NOT NULL DEFAULT true,
    MODIFY `end_date` DATE NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `career_manager_club_manager_id_club_id_career_id_start_date_key` ON `career_manager_club`(`manager_id`, `club_id`, `career_id`, `start_date`);

-- CreateIndex
CREATE UNIQUE INDEX `career_manager_national_team_manager_id_national_team_id_car_key` ON `career_manager_national_team`(`manager_id`, `national_team_id`, `career_id`, `start_date`);

-- AddForeignKey
ALTER TABLE `career_manager_club` ADD CONSTRAINT `career_manager_club_career_manager_id_fkey` FOREIGN KEY (`career_manager_id`) REFERENCES `career_manager`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_club` ADD CONSTRAINT `career_manager_club_manager_id_fkey` FOREIGN KEY (`manager_id`) REFERENCES `manager`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_national_team` ADD CONSTRAINT `career_manager_national_team_career_manager_id_fkey` FOREIGN KEY (`career_manager_id`) REFERENCES `career_manager`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_national_team` ADD CONSTRAINT `career_manager_national_team_manager_id_fkey` FOREIGN KEY (`manager_id`) REFERENCES `manager`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

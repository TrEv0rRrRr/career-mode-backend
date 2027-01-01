/*
  Warnings:

  - You are about to drop the column `career_id` on the `manager_club` table. All the data in the column will be lost.
  - You are about to drop the column `career_manager_id` on the `manager_club` table. All the data in the column will be lost.
  - You are about to drop the column `career_id` on the `manager_national_team` table. All the data in the column will be lost.
  - You are about to drop the column `career_manager_id` on the `manager_national_team` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[manager_id,club_id,start_date]` on the table `manager_club` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[manager_id,national_team_id,start_date]` on the table `manager_national_team` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `manager_id` to the `manager_club` table without a default value. This is not possible if the table is not empty.
  - Added the required column `manager_id` to the `manager_national_team` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `manager_club` DROP FOREIGN KEY `manager_club_career_id_fkey`;

-- DropForeignKey
ALTER TABLE `manager_club` DROP FOREIGN KEY `manager_club_career_manager_id_fkey`;

-- DropForeignKey
ALTER TABLE `manager_national_team` DROP FOREIGN KEY `manager_national_team_career_id_fkey`;

-- DropForeignKey
ALTER TABLE `manager_national_team` DROP FOREIGN KEY `manager_national_team_career_manager_id_fkey`;

-- DropIndex
DROP INDEX `manager_club_career_id_fkey` ON `manager_club`;

-- DropIndex
DROP INDEX `manager_club_career_manager_id_club_id_career_id_start_date_key` ON `manager_club`;

-- DropIndex
DROP INDEX `manager_national_team_career_id_fkey` ON `manager_national_team`;

-- DropIndex
DROP INDEX `manager_national_team_career_manager_id_national_team_id_car_key` ON `manager_national_team`;

-- AlterTable
ALTER TABLE `manager_club` DROP COLUMN `career_id`,
    DROP COLUMN `career_manager_id`,
    ADD COLUMN `manager_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `manager_national_team` DROP COLUMN `career_id`,
    DROP COLUMN `career_manager_id`,
    ADD COLUMN `manager_id` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `career_manager_club` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `career_manager_id` INTEGER NOT NULL,
    `club_id` INTEGER NOT NULL,
    `career_id` INTEGER NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NULL,

    UNIQUE INDEX `career_manager_club_career_manager_id_club_id_career_id_star_key`(`career_manager_id`, `club_id`, `career_id`, `start_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `career_manager_national_team` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `career_manager_id` INTEGER NOT NULL,
    `national_team_id` INTEGER NOT NULL,
    `career_id` INTEGER NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NULL,

    UNIQUE INDEX `career_manager_national_team_career_manager_id_national_team_key`(`career_manager_id`, `national_team_id`, `career_id`, `start_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `manager_club_manager_id_club_id_start_date_key` ON `manager_club`(`manager_id`, `club_id`, `start_date`);

-- CreateIndex
CREATE UNIQUE INDEX `manager_national_team_manager_id_national_team_id_start_date_key` ON `manager_national_team`(`manager_id`, `national_team_id`, `start_date`);

-- AddForeignKey
ALTER TABLE `manager_club` ADD CONSTRAINT `manager_club_manager_id_fkey` FOREIGN KEY (`manager_id`) REFERENCES `manager`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manager_national_team` ADD CONSTRAINT `manager_national_team_manager_id_fkey` FOREIGN KEY (`manager_id`) REFERENCES `manager`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_club` ADD CONSTRAINT `career_manager_club_career_manager_id_fkey` FOREIGN KEY (`career_manager_id`) REFERENCES `career_manager`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_club` ADD CONSTRAINT `career_manager_club_club_id_fkey` FOREIGN KEY (`club_id`) REFERENCES `club`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_club` ADD CONSTRAINT `career_manager_club_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_national_team` ADD CONSTRAINT `career_manager_national_team_career_manager_id_fkey` FOREIGN KEY (`career_manager_id`) REFERENCES `career_manager`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_national_team` ADD CONSTRAINT `career_manager_national_team_national_team_id_fkey` FOREIGN KEY (`national_team_id`) REFERENCES `national_team`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_manager_national_team` ADD CONSTRAINT `career_manager_national_team_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

/*
  Warnings:

  - A unique constraint covering the columns `[manager_id,club_id,career_id,start_date]` on the table `manager_club` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[manager_id,national_team_id,career_id,start_date]` on the table `manager_national_team` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[player_id,club_id,career_id,start_date]` on the table `player_club` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[player_id,national_team_id,career_id,start_date]` on the table `player_national_team` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `user_id` to the `career` table without a default value. This is not possible if the table is not empty.
  - Added the required column `career_id` to the `manager_club` table without a default value. This is not possible if the table is not empty.
  - Added the required column `career_id` to the `manager_national_team` table without a default value. This is not possible if the table is not empty.
  - Added the required column `potential` to the `player` table without a default value. This is not possible if the table is not empty.
  - Added the required column `career_id` to the `player_club` table without a default value. This is not possible if the table is not empty.
  - Added the required column `career_id` to the `player_national_team` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `manager_club` DROP FOREIGN KEY `manager_club_manager_id_fkey`;

-- DropForeignKey
ALTER TABLE `manager_national_team` DROP FOREIGN KEY `manager_national_team_manager_id_fkey`;

-- DropForeignKey
ALTER TABLE `player_club` DROP FOREIGN KEY `player_club_player_id_fkey`;

-- DropForeignKey
ALTER TABLE `player_national_team` DROP FOREIGN KEY `player_national_team_player_id_fkey`;

-- DropIndex
DROP INDEX `manager_club_manager_id_club_id_start_date_key` ON `manager_club`;

-- DropIndex
DROP INDEX `manager_national_team_manager_id_national_team_id_start_date_key` ON `manager_national_team`;

-- DropIndex
DROP INDEX `player_club_player_id_club_id_start_date_key` ON `player_club`;

-- DropIndex
DROP INDEX `player_national_team_player_id_national_team_id_start_date_key` ON `player_national_team`;

-- AlterTable
ALTER TABLE `career` ADD COLUMN `user_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `manager_club` ADD COLUMN `career_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `manager_national_team` ADD COLUMN `career_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `player` ADD COLUMN `potential` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `player_club` ADD COLUMN `career_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `player_national_team` ADD COLUMN `career_id` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `user` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `user_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `career_player` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `career_id` INTEGER NOT NULL,
    `player_id` INTEGER NOT NULL,
    `overall` INTEGER NULL,

    UNIQUE INDEX `career_player_career_id_player_id_key`(`career_id`, `player_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `career_player_position` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `career_id` INTEGER NOT NULL,
    `player_id` INTEGER NOT NULL,
    `position_id` INTEGER NOT NULL,
    `matches_played` INTEGER NOT NULL DEFAULT 0,
    `required_matches` INTEGER NOT NULL,
    `progress` ENUM('STARTING', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'STARTING',

    UNIQUE INDEX `career_player_position_career_id_player_id_position_id_key`(`career_id`, `player_id`, `position_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `manager_club_manager_id_club_id_career_id_start_date_key` ON `manager_club`(`manager_id`, `club_id`, `career_id`, `start_date`);

-- CreateIndex
CREATE UNIQUE INDEX `manager_national_team_manager_id_national_team_id_career_id__key` ON `manager_national_team`(`manager_id`, `national_team_id`, `career_id`, `start_date`);

-- CreateIndex
CREATE UNIQUE INDEX `player_club_player_id_club_id_career_id_start_date_key` ON `player_club`(`player_id`, `club_id`, `career_id`, `start_date`);

-- CreateIndex
CREATE UNIQUE INDEX `player_national_team_player_id_national_team_id_career_id_st_key` ON `player_national_team`(`player_id`, `national_team_id`, `career_id`, `start_date`);

-- AddForeignKey
ALTER TABLE `career` ADD CONSTRAINT `career_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `player_club` ADD CONSTRAINT `player_club_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `player_national_team` ADD CONSTRAINT `player_national_team_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manager_club` ADD CONSTRAINT `manager_club_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manager_national_team` ADD CONSTRAINT `manager_national_team_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_player` ADD CONSTRAINT `career_player_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_player` ADD CONSTRAINT `career_player_player_id_fkey` FOREIGN KEY (`player_id`) REFERENCES `player`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_player_position` ADD CONSTRAINT `career_player_position_career_id_fkey` FOREIGN KEY (`career_id`) REFERENCES `career`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_player_position` ADD CONSTRAINT `career_player_position_player_id_fkey` FOREIGN KEY (`player_id`) REFERENCES `player`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `career_player_position` ADD CONSTRAINT `career_player_position_position_id_fkey` FOREIGN KEY (`position_id`) REFERENCES `position`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

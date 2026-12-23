/*
  Warnings:

  - You are about to drop the column `country` on the `club` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `stadium` table. All the data in the column will be lost.
  - Added the required column `country_id` to the `club` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country_id` to the `manager` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country_id` to the `national_team` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country_id` to the `player` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country_id` to the `stadium` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `club` DROP COLUMN `country`,
    ADD COLUMN `country_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `competition` ADD COLUMN `country_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `image` MODIFY `entity_type` ENUM('PLAYERS', 'CLUBS', 'NATIONAL_TEAMS', 'COMPETITIONS', 'STADIUMS', 'MANAGERS', 'COUNTRIES') NOT NULL;

-- AlterTable
ALTER TABLE `manager` ADD COLUMN `country_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `national_team` ADD COLUMN `country_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `player` ADD COLUMN `country_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `stadium` DROP COLUMN `country`,
    ADD COLUMN `country_id` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `country` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `confederation` ENUM('UEFA', 'CONMEBOL', 'CONCACAF', 'AFC', 'CAF', 'OFC') NOT NULL,

    UNIQUE INDEX `country_name_key`(`name`),
    UNIQUE INDEX `country_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `player` ADD CONSTRAINT `player_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manager` ADD CONSTRAINT `manager_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `competition` ADD CONSTRAINT `competition_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stadium` ADD CONSTRAINT `stadium_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `club` ADD CONSTRAINT `club_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `national_team` ADD CONSTRAINT `national_team_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

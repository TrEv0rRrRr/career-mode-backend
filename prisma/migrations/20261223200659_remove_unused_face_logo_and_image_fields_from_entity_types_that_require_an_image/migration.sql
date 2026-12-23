/*
  Warnings:

  - You are about to drop the column `logo` on the `club` table. All the data in the column will be lost.
  - You are about to drop the column `logo` on the `competition` table. All the data in the column will be lost.
  - You are about to drop the column `face` on the `manager` table. All the data in the column will be lost.
  - You are about to drop the column `logo` on the `national_team` table. All the data in the column will be lost.
  - You are about to drop the column `face` on the `player` table. All the data in the column will be lost.
  - You are about to drop the column `image` on the `stadium` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `club` DROP COLUMN `logo`;

-- AlterTable
ALTER TABLE `competition` DROP COLUMN `logo`;

-- AlterTable
ALTER TABLE `manager` DROP COLUMN `face`;

-- AlterTable
ALTER TABLE `national_team` DROP COLUMN `logo`;

-- AlterTable
ALTER TABLE `player` DROP COLUMN `face`;

-- AlterTable
ALTER TABLE `stadium` DROP COLUMN `image`;

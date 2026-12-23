/*
  Warnings:

  - You are about to drop the column `nationality` on the `manager` table. All the data in the column will be lost.
  - You are about to drop the column `nationality` on the `player` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `manager` DROP COLUMN `nationality`;

-- AlterTable
ALTER TABLE `player` DROP COLUMN `nationality`;

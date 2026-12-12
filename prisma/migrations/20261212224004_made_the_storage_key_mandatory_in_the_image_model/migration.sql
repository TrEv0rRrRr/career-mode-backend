/*
  Warnings:

  - Made the column `storage_key` on table `image` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `image` MODIFY `storage_key` VARCHAR(191) NOT NULL;

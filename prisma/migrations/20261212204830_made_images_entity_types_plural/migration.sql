/*
  Warnings:

  - The values [PLAYER,CLUB,NATIONAL_TEAM,COMPETITION,STADIUM,MANAGER] on the enum `image_entity_type` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `image` MODIFY `entity_type` ENUM('PLAYERS', 'CLUBS', 'NATIONAL_TEAMS', 'COMPETITIONS', 'STADIUMS', 'MANAGERS') NOT NULL;

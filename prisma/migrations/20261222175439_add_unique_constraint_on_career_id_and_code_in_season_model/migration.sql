/*
  Warnings:

  - A unique constraint covering the columns `[career_id,code]` on the table `season` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `season_career_id_code_key` ON `season`(`career_id`, `code`);

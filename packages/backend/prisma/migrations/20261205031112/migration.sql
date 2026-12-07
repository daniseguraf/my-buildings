/*
  Warnings:

  - A unique constraint covering the columns `[building_id]` on the table `building_image` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "building_image_building_id_key" ON "building_image"("building_id");

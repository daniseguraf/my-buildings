/*
  Warnings:

  - Added the required column `public_id` to the `common_area_image` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "common_area_image" ADD COLUMN     "public_id" TEXT NOT NULL;

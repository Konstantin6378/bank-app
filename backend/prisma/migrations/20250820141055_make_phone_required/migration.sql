/*
  Warnings:

  - Made the column `phoneNumber` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- Сначала заполняем пустые номера телефонов временными значениями
UPDATE "User" SET "phoneNumber" = CONCAT('+7', LPAD(CAST(id AS TEXT), 10, '0')) WHERE "phoneNumber" IS NULL;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "phoneNumber" SET NOT NULL;

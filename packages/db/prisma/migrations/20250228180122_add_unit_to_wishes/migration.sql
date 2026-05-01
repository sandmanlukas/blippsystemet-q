/*
  Warnings:

  - Changed the type of `amount` on the `Wish` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Wish" ADD COLUMN     "unit" TEXT NOT NULL DEFAULT 'st',
DROP COLUMN "amount",
ADD COLUMN     "amount" INTEGER NOT NULL;

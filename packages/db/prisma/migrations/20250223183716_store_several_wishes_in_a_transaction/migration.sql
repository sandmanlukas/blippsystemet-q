/*
  Warnings:

  - You are about to drop the column `wishId` on the `WishTransaction` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "WishTransaction" DROP CONSTRAINT "WishTransaction_wishId_fkey";

-- AlterTable
ALTER TABLE "WishTransaction" DROP COLUMN "wishId";

-- CreateTable
CREATE TABLE "_WishToWishTransaction" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_WishToWishTransaction_AB_unique" ON "_WishToWishTransaction"("A", "B");

-- CreateIndex
CREATE INDEX "_WishToWishTransaction_B_index" ON "_WishToWishTransaction"("B");

-- AddForeignKey
ALTER TABLE "_WishToWishTransaction" ADD CONSTRAINT "_WishToWishTransaction_A_fkey" FOREIGN KEY ("A") REFERENCES "Wish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_WishToWishTransaction" ADD CONSTRAINT "_WishToWishTransaction_B_fkey" FOREIGN KEY ("B") REFERENCES "WishTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

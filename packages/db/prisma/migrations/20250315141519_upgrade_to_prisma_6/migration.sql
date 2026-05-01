-- AlterTable
ALTER TABLE "_WishToWishTransaction" ADD CONSTRAINT "_WishToWishTransaction_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_WishToWishTransaction_AB_unique";

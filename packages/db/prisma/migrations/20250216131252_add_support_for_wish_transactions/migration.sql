-- AlterTable
ALTER TABLE "Wish" ADD COLUMN     "givenOut" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "WishTransaction" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "wishId" TEXT NOT NULL,
    "isLoan" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WishTransaction_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "WishTransaction" ADD CONSTRAINT "WishTransaction_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "Wish"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishTransaction" ADD CONSTRAINT "WishTransaction_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "WishTransaction" ADD COLUMN     "remarkId" TEXT;

-- CreateTable
CREATE TABLE "WishTransactionRemark" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "remark" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WishTransactionRemark_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "WishTransaction" ADD CONSTRAINT "WishTransaction_remarkId_fkey" FOREIGN KEY ("remarkId") REFERENCES "WishTransactionRemark"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishTransactionRemark" ADD CONSTRAINT "WishTransactionRemark_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

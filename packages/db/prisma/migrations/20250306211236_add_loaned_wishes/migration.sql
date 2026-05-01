-- CreateTable
CREATE TABLE "LoanedWish" (
    "id" TEXT NOT NULL,
    "wishId" TEXT NOT NULL,
    "loanedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LoanedWish_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LoanedWish_wishId_key" ON "LoanedWish"("wishId");

-- AddForeignKey
ALTER TABLE "LoanedWish" ADD CONSTRAINT "LoanedWish_wishId_fkey" FOREIGN KEY ("wishId") REFERENCES "Wish"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

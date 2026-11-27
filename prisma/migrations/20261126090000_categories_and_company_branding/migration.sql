-- CreateEnum
CREATE TYPE "JobCategory" AS ENUM ('ENGINEERING', 'DATA', 'DESIGN', 'PRODUCT', 'MARKETING', 'SALES', 'FINANCE', 'OPERATIONS', 'PEOPLE', 'OTHER');

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "brandColor" TEXT,
ADD COLUMN     "founded" INTEGER,
ADD COLUMN     "perks" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "category" "JobCategory" NOT NULL DEFAULT 'OTHER';

-- CreateIndex
CREATE INDEX "Job_category_status_idx" ON "Job"("category", "status");

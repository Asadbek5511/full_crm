-- CreateEnum
CREATE TYPE "CourseLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "assistantId" INTEGER,
ADD COLUMN     "intro_video" TEXT,
ADD COLUMN     "level" "CourseLevel" NOT NULL DEFAULT 'BEGINNER';

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_assistantId_fkey" FOREIGN KEY ("assistantId") REFERENCES "Assistant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

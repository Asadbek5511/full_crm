-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "notify_grades" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "notify_homework" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notify_lessons" BOOLEAN NOT NULL DEFAULT true;

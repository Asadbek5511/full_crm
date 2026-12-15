-- Bitta darsda bitta o'quvchi uchun bitta davomat yozuvi (qayta saqlanganda yangilanadi).
CREATE UNIQUE INDEX "Attendance_lessonId_studentId_key" ON "Attendance"("lessonId", "studentId");

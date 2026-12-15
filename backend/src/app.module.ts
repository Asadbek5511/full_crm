import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { TeachersModule } from './modules/teachers/teachers.module';
import { StudentsModule } from './modules/students/students.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { GroupsModule } from './modules/groups/groups.module';
import { CoursesModule } from './modules/courses/courses.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtTokenModule } from './core/utils/jwt.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { join } from 'path';
import { SeederModule } from './common/seeders/seeder.module';
import { EmailModule } from './common/email/email.module';
import { RedisModule } from './common/redis/redis.module';
import { VerificationModule } from './modules/verification/verification.module';
import { LessonsModule } from './modules/lessons/lessons.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { HomeworksModule } from './modules/homeworks/homeworks.module';
import { PublicModule } from './modules/public/public.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { SectionsModule } from './modules/sections/sections.module';
import { CourseContentModule } from './modules/course-content/course-content.module';
import { TeacherSelfModule } from './modules/teacher-self/teacher-self.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CertificatesModule } from './modules/certificates/certificates.module';
import { AssistantsModule } from './modules/assistants/assistants.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { ResultsModule } from './modules/results/results.module';
import { StatsModule } from './modules/stats/stats.module';
import { UploadModule } from './modules/upload/upload.module';
import { CommentsModule } from './modules/comments/comments.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { ExamsModule } from './modules/exams/exams.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'src', 'uploads'),
    }),
    // Umumiy chegara; login va SMS kodi kabi nozik endpointlarda
    // `@Throttle` bilan qattiqroq limit qo'yiladi.
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: Number(process.env.THROTTLE_TTL ?? 60_000),
        limit: Number(process.env.THROTTLE_LIMIT ?? 300),
      },
    ]),
    AuthModule,
    UsersModule,
    TeachersModule,
    StudentsModule,
    RoomsModule,
    GroupsModule,
    CoursesModule,
    JwtTokenModule,
    SeederModule,
    EmailModule,
    RedisModule,
    VerificationModule,
    LessonsModule,
    AttendanceModule,
    HomeworksModule,
    PublicModule,
    CategoriesModule,
    SectionsModule,
    CourseContentModule,
    TeacherSelfModule,
    PaymentsModule,
    CertificatesModule,
    AssistantsModule,
    RatingsModule,
    ResultsModule,
    StatsModule,
    UploadModule,
    CommentsModule,
    FavoritesModule,
    ExamsModule,
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

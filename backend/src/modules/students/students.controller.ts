import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UnsupportedMediaTypeException,
  Req,
} from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
} from '@nestjs/swagger';
import { RolesGuard } from 'src/common/decorators/roles';
import { Roles } from '@prisma/client';
import { RoleGuard } from 'src/common/guards/role.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { CreateResponseHomeworkDto } from './dto/create-homework.dto';
import {
  ChangeStudentPasswordDto,
  UpdateStudentProfileDto,
} from './dto/student-profile.dto';
import { ALL_FILE_TYPES, buildMulterOptions } from '../upload/upload.config';

@ApiBearerAuth()
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @ApiOperation({ summary: `${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Get('group/:groupId/lessons')
  getOneGroup(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Req() req: Request,
  ) {
    return this.studentsService.getOneGroupLessons(groupId, req['user']);
  }

  @ApiOperation({ summary: `${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Get('my/group')
  getMyGroups(@Req() req: Request) {
    return this.studentsService.getMyGroup(req['user']);
  }

  @ApiOperation({ summary: `${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Get('my/courses')
  getMyCourses(@Req() req: Request) {
    return this.studentsService.getMyCourses(req['user']);
  }

  @ApiOperation({ summary: `Mening profilim — ${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Get('my/profile')
  getMyProfile(@Req() req: Request) {
    return this.studentsService.getMyProfile(req['user']);
  }

  @ApiOperation({ summary: `Profilni yangilash — ${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Patch('my/profile')
  updateMyProfile(
    @Body() payload: UpdateStudentProfileDto,
    @Req() req: Request,
  ) {
    return this.studentsService.updateMyProfile(payload, req['user']);
  }

  @ApiOperation({ summary: `Parolni almashtirish — ${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Patch('my/password')
  changeMyPassword(
    @Body() payload: ChangeStudentPasswordDto,
    @Req() req: Request,
  ) {
    return this.studentsService.changeMyPassword(payload, req['user']);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        fullname: { type: 'string' },
        contact: { type: 'string' },
        email: { type: 'string' },
        address: { type: 'string' },
        password: { type: 'string' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './src/uploads',
        filename: (req, file, cb) => {
          const filename = Date.now() + '.' + file.mimetype.split('/')[1];

          cb(null, filename);
        },
      }),
      fileFilter: (req, file, cb) => {
        const existsFileType = ['jpg', 'png', 'jpeg', 'svg'];

        if (!existsFileType.includes(file.mimetype.split('/')[1])) {
          return cb(new UnsupportedMediaTypeException(), false);
        }

        cb(null, true);
      },
    }),
  )
  create(
    @Body() createStudentDto: CreateStudentDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.studentsService.create(
      createStudentDto,
      file?.filename ?? null,
    );
  }

  @ApiOperation({ summary: `${Roles.STUDENT}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        description: { type: 'string' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @Post('lesson/:lessonId/homework/:homeworkId')
  // Uy vazifasiga rasm ham, hujjat (pdf/doc/zip…) ham biriktirilishi mumkin.
  @UseInterceptors(FileInterceptor('file', buildMulterOptions(ALL_FILE_TYPES)))
  createResponseHomework(
    @Param('lessonId', ParseIntPipe) lessonId: number,
    @Param('homeworkId', ParseIntPipe) homeworkId: number,
    @Req() req: Request,
    @Body() payload: CreateResponseHomeworkDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.studentsService.createResponseHomework(
      lessonId,
      homeworkId,
      payload,
      req['user'],
      file?.filename,
    );
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Get('group/:groupId')
  getAllGroupStudents(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.studentsService.getAllGroupStudents(groupId);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.remove(id);
  }
}

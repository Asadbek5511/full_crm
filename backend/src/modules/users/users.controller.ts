import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Req,
  UseGuards,
  UseInterceptors,
  UnsupportedMediaTypeException,
  UploadedFile,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  ChangeUserPasswordDto,
  UpdateUserProfileDto,
} from './dto/user-profile.dto';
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

@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Diqqat: `my/...` yo'llari `:id` dan OLDIN turishi shart.

  @ApiOperation({ summary: 'Mening profilim' })
  @Get('my/profile')
  getMyProfile(@Req() req: Request) {
    return this.usersService.getMyProfile(req['user']);
  }

  @ApiOperation({ summary: 'Profilni yangilash' })
  @Patch('my/profile')
  updateMyProfile(@Body() payload: UpdateUserProfileDto, @Req() req: Request) {
    return this.usersService.updateMyProfile(payload, req['user']);
  }

  @ApiOperation({ summary: 'Parolni almashtirish' })
  @Patch('my/password')
  changeMyPassword(
    @Body() payload: ChangeUserPasswordDto,
    @Req() req: Request,
  ) {
    return this.usersService.changeMyPassword(payload, req['user']);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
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
    @Body() createUserDto: CreateUserDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.create(createUserDto, file?.filename);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}

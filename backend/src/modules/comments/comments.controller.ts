import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { RolesGuard } from 'src/common/decorators/roles';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ReactCommentDto } from './dto/react-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@ApiTags('comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @ApiOperation({ summary: 'Kurs izohlari — ochiq (public)' })
  @ApiQuery({ name: 'courseId', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @Get()
  findAll(
    @Query('courseId') courseId?: number,
    @Query('search') search?: string,
  ) {
    return this.commentsService.findAll(
      courseId ? Number(courseId) : undefined,
      search,
    );
  }

  @ApiOperation({ summary: 'Bitta izoh — ochiq (public)' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.commentsService.findOne(id);
  }

  @ApiOperation({ summary: `Izoh qoldirish — ${Roles.STUDENT}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Post()
  create(@Body() dto: CreateCommentDto, @Req() req: Request) {
    return this.commentsService.create(dto, req['user']);
  }

  @ApiOperation({ summary: 'Izohni tahrirlash — egasi yoki admin' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCommentDto,
    @Req() req: Request,
  ) {
    return this.commentsService.update(id, dto, req['user']);
  }

  @ApiOperation({ summary: "Izohni o'chirish — egasi yoki admin" })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    return this.commentsService.remove(id, req['user']);
  }

  @ApiOperation({ summary: `Like / dislike — ${Roles.STUDENT}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Post(':id/react')
  react(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReactCommentDto,
    @Req() req: Request,
  ) {
    return this.commentsService.react(id, dto.type, req['user']);
  }
}

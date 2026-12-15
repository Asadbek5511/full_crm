import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@prisma/client';
import { RolesGuard } from 'src/common/decorators/roles';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { FavoritesService } from './favorites.service';

@ApiTags('favorites')
@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.STUDENT)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @ApiOperation({ summary: `Sevimli kurslarim — ${Roles.STUDENT}` })
  @Get()
  findMy(@Req() req: Request) {
    return this.favoritesService.findMy(req['user']);
  }

  @ApiOperation({
    summary: `Kursni sevimlilarga qo'shish / olib tashlash — ${Roles.STUDENT}`,
  })
  @Post(':courseId')
  toggle(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Req() req: Request,
  ) {
    return this.favoritesService.toggle(courseId, req['user']);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  Query,
  Req,
} from '@nestjs/common';
import { CertificatesService } from './certificates.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard } from 'src/common/decorators/roles';
import { Roles } from '@prisma/client';
import { RoleGuard } from 'src/common/guards/role.guard';

@ApiTags('certificates')
@Controller('certificates')
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  // Diqqat: `verify/:number` va `my` `:id` dan OLDIN turishi shart,
  // aks holda ular `:id` bilan ushlanib, ParseIntPipe xato beradi.

  @ApiOperation({
    summary: "Sertifikatni raqami bo'yicha tekshirish — ochiq (public)",
  })
  @Get('verify/:number')
  verify(@Param('number') number: string) {
    return this.certificatesService.verify(number);
  }

  @ApiOperation({ summary: `Mening sertifikatlarim — ${Roles.STUDENT}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Get('my')
  findMy(@Req() req: Request) {
    return this.certificatesService.findAll(req['user'].id);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Post()
  create(@Body() dto: CreateCertificateDto) {
    return this.certificatesService.create(dto);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @ApiBearerAuth()
  @ApiQuery({ name: 'studentId', required: false, type: Number })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Get()
  findAll(@Query('studentId') studentId?: number) {
    return this.certificatesService.findAll(
      studentId ? Number(studentId) : undefined,
    );
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.certificatesService.findOne(id);
  }

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.certificatesService.remove(id);
  }
}

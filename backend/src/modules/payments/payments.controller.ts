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
  Query,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard } from 'src/common/decorators/roles';
import { PaymentStatus, Roles } from '@prisma/client';
import { RoleGuard } from 'src/common/guards/role.guard';

@ApiTags('payments')
@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @ApiOperation({ summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}` })
  @Post()
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(dto);
  }

  @ApiQuery({ name: 'status', required: false, enum: PaymentStatus })
  @ApiQuery({ name: 'studentId', required: false, type: Number })
  @ApiQuery({ name: 'courseId', required: false, type: Number })
  @Get()
  findAll(
    @Query('status') status?: PaymentStatus,
    @Query('studentId') studentId?: number,
    @Query('courseId') courseId?: number,
  ) {
    return this.paymentsService.findAll({
      status,
      studentId: studentId ? Number(studentId) : undefined,
      courseId: courseId ? Number(courseId) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaymentDto) {
    return this.paymentsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.remove(id);
  }
}

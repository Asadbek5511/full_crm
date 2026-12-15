import {
  Body,
  Controller,
  Headers,
  Param as RouteParam,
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
import {
  ConfirmPurchaseDto,
  InitiatePurchaseDto,
  ProviderCallbackDto,
} from './dto/purchase.dto';
import { PurchaseService } from './purchase.service';

@ApiTags('purchase')
@Controller('purchase')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  /**
   * Payme/Click tasdig'i. Token bilan emas, imzo bilan himoyalangan —
   * provayder serveri chaqiradi, shuning uchun bu yo'l guard'lardan tashqarida.
   */
  @ApiOperation({ summary: "To'lov provayderi callback'i (imzo bilan)" })
  @Post('callback/:provider')
  providerCallback(
    @RouteParam('provider') provider: 'payme' | 'click',
    @Body() dto: ProviderCallbackDto,
    @Headers('x-signature') signature?: string,
  ) {
    return this.purchaseService.providerCallback(provider, dto, signature);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @ApiOperation({ summary: `Mening to'lovlarim — ${Roles.STUDENT}` })
  @Get('my')
  findMy(@Req() req: Request) {
    return this.purchaseService.findMy(req['user']);
  }

  @ApiOperation({
    summary: `Kursni sotib olishni boshlash — ${Roles.STUDENT}`,
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Post('courses/:courseId')
  initiate(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: InitiatePurchaseDto,
    @Req() req: Request,
  ) {
    return this.purchaseService.initiate(courseId, dto, req['user']);
  }

  @ApiOperation({ summary: `To'lovni tasdiqlash — ${Roles.STUDENT}` })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.STUDENT)
  @Post(':paymentId/confirm')
  confirm(
    @Param('paymentId', ParseIntPipe) paymentId: number,
    @Body() dto: ConfirmPurchaseDto,
    @Req() req: Request,
  ) {
    return this.purchaseService.confirm(paymentId, dto, req['user']);
  }
}

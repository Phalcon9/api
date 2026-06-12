import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PortalService } from './portal.service';
import { RescheduleDto } from './dto/reschedule.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('portal')
@ApiBearerAuth()
@Roles(Role.PATIENT)
@Controller('portal')
export class PortalController {
  constructor(private readonly portal: PortalService) {}

  @Get('dashboard')
  dashboard(@CurrentUser('patientId') patientId?: string | null) {
    return this.portal.dashboard(patientId);
  }

  @Get('appointments')
  appointments(@CurrentUser('patientId') patientId?: string | null) {
    return this.portal.appointments(patientId);
  }

  @Get('prescriptions')
  prescriptions(@CurrentUser('patientId') patientId?: string | null) {
    return this.portal.prescriptions(patientId);
  }

  @Get('results')
  results(@CurrentUser('patientId') patientId?: string | null) {
    return this.portal.results(patientId);
  }

  @Get('records')
  records(@CurrentUser('patientId') patientId?: string | null) {
    return this.portal.records(patientId);
  }

  @Post('prescriptions/:id/refill')
  refill(
    @CurrentUser('patientId') patientId: string | null | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.requestRefill(patientId, id);
  }

  @Patch('appointments/:id/reschedule')
  reschedule(
    @CurrentUser('patientId') patientId: string | null | undefined,
    @Param('id') id: string,
    @Body() dto: RescheduleDto,
  ) {
    return this.portal.reschedule(patientId, id, dto);
  }

  @Delete('appointments/:id')
  cancel(
    @CurrentUser('patientId') patientId: string | null | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.cancel(patientId, id);
  }

  @Get('results/:id/download')
  download(
    @CurrentUser('patientId') patientId: string | null | undefined,
    @Param('id') id: string,
  ) {
    return this.portal.downloadResult(patientId, id);
  }
}

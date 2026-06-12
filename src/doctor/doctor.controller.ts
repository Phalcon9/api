import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AppointmentStatus, Role } from '@prisma/client';
import { DoctorPortalService } from './doctor.service';
import {
  CreatePrescriptionDto,
  CreateRecordDto,
  CreateResultDto,
  UpdateAppointmentStatusDto,
} from './dto/doctor.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('doctor')
@ApiBearerAuth()
@Roles(Role.DOCTOR)
@Controller('doctor')
export class DoctorPortalController {
  constructor(private readonly doctor: DoctorPortalService) {}

  @Get('appointments')
  appointments(
    @CurrentUser('doctorId') doctorId: string | null | undefined,
    @Query('status') status?: AppointmentStatus,
    @Query('date') date?: string,
  ) {
    return this.doctor.listAppointments(doctorId, { status, date });
  }

  @Patch('appointments/:id/status')
  updateStatus(
    @CurrentUser('doctorId') doctorId: string | null | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.doctor.updateAppointmentStatus(doctorId, id, dto.status);
  }

  @Post('patients/:patientId/prescriptions')
  createPrescription(
    @CurrentUser('doctorId') doctorId: string | null | undefined,
    @Param('patientId') patientId: string,
    @Body() dto: CreatePrescriptionDto,
  ) {
    return this.doctor.createPrescription(doctorId, patientId, dto);
  }

  @Post('patients/:patientId/results')
  createResult(
    @CurrentUser('doctorId') doctorId: string | null | undefined,
    @Param('patientId') patientId: string,
    @Body() dto: CreateResultDto,
  ) {
    return this.doctor.createResult(doctorId, patientId, dto);
  }

  @Post('patients/:patientId/records')
  createRecord(
    @CurrentUser('doctorId') doctorId: string | null | undefined,
    @Param('patientId') patientId: string,
    @Body() dto: CreateRecordDto,
  ) {
    return this.doctor.createRecord(doctorId, patientId, dto);
  }
}

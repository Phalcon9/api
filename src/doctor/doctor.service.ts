import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { assertOwnership } from '../common/utils/ownership';
import { humanize, isoDate } from '../common/utils/format';
import {
  CreatePrescriptionDto,
  CreateRecordDto,
  CreateResultDto,
} from './dto/doctor.dto';

@Injectable()
export class DoctorPortalService {
  constructor(private readonly prisma: PrismaService) {}

  private requireDoctor(doctorId?: string | null): string {
    if (!doctorId) {
      throw new ForbiddenException('No doctor profile for this account.');
    }
    return doctorId;
  }

  private async ensurePatient(patientId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });
    if (!patient) throw new NotFoundException('Patient not found.');
    return patient;
  }

  async listAppointments(
    doctorIdRaw: string | null | undefined,
    filters: { status?: AppointmentStatus; date?: string },
  ) {
    const doctorId = this.requireDoctor(doctorIdRaw);
    const rows = await this.prisma.appointment.findMany({
      where: {
        doctorId,
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.date ? { date: new Date(filters.date) } : {}),
      },
      include: { department: { select: { name: true } } },
      orderBy: { date: 'asc' },
    });
    return rows.map((a) => ({
      id: a.id,
      reference: a.reference,
      patient: a.name,
      email: a.email,
      phone: a.phone,
      department: a.department.name,
      date: isoDate(a.date),
      time: a.timeSlot,
      type: a.type,
      status: humanize(a.status),
      reason: a.reason,
    }));
  }

  async updateAppointmentStatus(
    doctorIdRaw: string | null | undefined,
    id: string,
    status: AppointmentStatus,
  ) {
    const doctorId = this.requireDoctor(doctorIdRaw);
    const appt = await this.prisma.appointment.findUnique({ where: { id } });
    assertOwnership(appt, 'doctorId', doctorId, 'appointment');
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status },
    });
    return { id: updated.id, status: humanize(updated.status) };
  }

  async createPrescription(
    doctorIdRaw: string | null | undefined,
    patientId: string,
    dto: CreatePrescriptionDto,
  ) {
    const doctorId = this.requireDoctor(doctorIdRaw);
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
    });
    await this.ensurePatient(patientId);
    return this.prisma.prescription.create({
      data: {
        patientId,
        doctorId,
        prescribedBy: doctor?.name ?? 'Doctor',
        medication: dto.medication,
        dosage: dto.dosage,
        date: dto.date ? new Date(dto.date) : new Date(),
        refills: dto.refills ?? 0,
        active: dto.active ?? true,
      },
    });
  }

  async createResult(
    doctorIdRaw: string | null | undefined,
    patientId: string,
    dto: CreateResultDto,
  ) {
    const doctorId = this.requireDoctor(doctorIdRaw);
    await this.ensurePatient(patientId);
    return this.prisma.testResult.create({
      data: {
        patientId,
        doctorId,
        test: dto.test,
        status: dto.status,
        value: dto.value,
        date: dto.date ? new Date(dto.date) : new Date(),
      },
    });
  }

  async createRecord(
    doctorIdRaw: string | null | undefined,
    patientId: string,
    dto: CreateRecordDto,
  ) {
    const doctorId = this.requireDoctor(doctorIdRaw);
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { department: { select: { name: true } } },
    });
    await this.ensurePatient(patientId);
    return this.prisma.medicalRecord.create({
      data: {
        patientId,
        doctorId,
        title: dto.title,
        summary: dto.summary,
        doctorName: doctor?.name ?? 'Doctor',
        departmentName: doctor?.department.name ?? '',
        status: dto.status ?? 'REVIEWED',
        date: dto.date ? new Date(dto.date) : new Date(),
      },
    });
  }
}

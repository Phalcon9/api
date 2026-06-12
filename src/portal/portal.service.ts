import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { assertOwnership } from '../common/utils/ownership';
import { humanize, isoDate } from '../common/utils/format';
import { RescheduleDto } from './dto/reschedule.dto';

@Injectable()
export class PortalService {
  constructor(private readonly prisma: PrismaService) {}

  private requirePatient(patientId?: string | null): string {
    if (!patientId) {
      throw new ForbiddenException('No patient profile for this account.');
    }
    return patientId;
  }

  async dashboard(patientIdRaw?: string | null) {
    const patientId = this.requirePatient(patientIdRaw);
    const [appointments, prescriptions, results, records] = await Promise.all([
      this.appointments(patientId),
      this.prescriptions(patientId),
      this.results(patientId),
      this.records(patientId),
    ]);
    return {
      appointments,
      prescriptions,
      results,
      records,
      stats: {
        appointments: appointments.length,
        prescriptions: prescriptions.filter((p) => p.active).length,
        results: results.length,
        records: records.length,
      },
    };
  }

  async appointments(patientIdRaw?: string | null) {
    const patientId = this.requirePatient(patientIdRaw);
    const rows = await this.prisma.appointment.findMany({
      where: { patientId },
      include: {
        doctor: { select: { name: true } },
        department: { select: { name: true } },
      },
      orderBy: { date: 'asc' },
    });
    return rows.map((a) => ({
      id: a.id,
      doctor: a.doctor.name,
      department: a.department.name,
      date: isoDate(a.date),
      time: a.timeSlot,
      type: a.type,
      status: humanize(a.status),
    }));
  }

  async prescriptions(patientIdRaw?: string | null) {
    const patientId = this.requirePatient(patientIdRaw);
    const rows = await this.prisma.prescription.findMany({
      where: { patientId },
      orderBy: { date: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      medication: r.medication,
      dosage: r.dosage,
      prescribedBy: r.prescribedBy,
      date: isoDate(r.date),
      refills: r.refills,
      active: r.active,
      refillStatus: r.refillStatus === 'NONE' ? null : humanize(r.refillStatus),
    }));
  }

  async results(patientIdRaw?: string | null) {
    const patientId = this.requirePatient(patientIdRaw);
    const rows = await this.prisma.testResult.findMany({
      where: { patientId },
      orderBy: { date: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      test: r.test,
      date: isoDate(r.date),
      status: humanize(r.status),
      value: r.value,
    }));
  }

  async records(patientIdRaw?: string | null) {
    const patientId = this.requirePatient(patientIdRaw);
    const rows = await this.prisma.medicalRecord.findMany({
      where: { patientId },
      orderBy: { date: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      doctor: r.doctorName,
      department: r.departmentName,
      date: isoDate(r.date),
      status: humanize(r.status),
      summary: r.summary,
    }));
  }

  async requestRefill(patientIdRaw: string | null | undefined, id: string) {
    const patientId = this.requirePatient(patientIdRaw);
    const rx = await this.prisma.prescription.findUnique({ where: { id } });
    assertOwnership(rx, 'patientId', patientId, 'prescription');
    await this.prisma.prescription.update({
      where: { id },
      data: { refillStatus: 'REQUESTED' },
    });
    return { ok: true, refillStatus: 'Requested' };
  }

  async reschedule(
    patientIdRaw: string | null | undefined,
    id: string,
    dto: RescheduleDto,
  ) {
    const patientId = this.requirePatient(patientIdRaw);
    const appt = await this.prisma.appointment.findUnique({ where: { id } });
    assertOwnership(appt, 'patientId', patientId, 'appointment');
    await this.prisma.appointment.update({
      where: { id },
      data: {
        status: 'RESCHEDULE_REQUESTED',
        ...(dto.date ? { date: new Date(dto.date) } : {}),
        ...(dto.time ? { timeSlot: dto.time } : {}),
      },
    });
    return { ok: true, status: 'Reschedule requested' };
  }

  async cancel(patientIdRaw: string | null | undefined, id: string) {
    const patientId = this.requirePatient(patientIdRaw);
    const appt = await this.prisma.appointment.findUnique({ where: { id } });
    assertOwnership(appt, 'patientId', patientId, 'appointment');
    await this.prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
    return { ok: true, status: 'Cancelled' };
  }

  async downloadResult(patientIdRaw: string | null | undefined, id: string) {
    const patientId = this.requirePatient(patientIdRaw);
    const found = await this.prisma.testResult.findUnique({ where: { id } });
    const result = assertOwnership(found, 'patientId', patientId, 'test result');
    return {
      id: result.id,
      test: result.test,
      fileUrl: result.fileUrl ?? null,
      message: result.fileUrl
        ? 'Download ready.'
        : 'No document attached (mock).',
    };
  }
}

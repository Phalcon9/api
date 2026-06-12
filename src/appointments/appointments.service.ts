import { BadRequestException, Injectable } from '@nestjs/common';
import { PatientType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto, user?: AuthUser) {
    const department = await this.prisma.department.findUnique({
      where: { slug: dto.department },
    });
    if (!department) {
      throw new BadRequestException(`Unknown department "${dto.department}".`);
    }
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctor },
    });
    if (!doctor) {
      throw new BadRequestException(`Unknown doctor "${dto.doctor}".`);
    }

    const reference = await this.generateReference();
    const appointment = await this.prisma.appointment.create({
      data: {
        reference,
        patientId: user?.patientId ?? null,
        doctorId: doctor.id,
        departmentId: department.id,
        date: new Date(dto.date),
        timeSlot: dto.time,
        status: 'PENDING',
        patientType: dto.patientType.toUpperCase() as PatientType,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        reason: dto.reason ?? null,
      },
    });

    return {
      reference: appointment.reference,
      status: appointment.status,
      id: appointment.id,
      department: department.name,
      doctor: doctor.name,
      date: dto.date,
      time: dto.time,
    };
  }

  private async generateReference(): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const candidate = `LC-${100000 + Math.floor(Math.random() * 900000)}`;
      const exists = await this.prisma.appointment.findUnique({
        where: { reference: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
    }
    throw new Error('Could not generate a unique appointment reference');
  }
}

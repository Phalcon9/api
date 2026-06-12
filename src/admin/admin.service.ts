import { Injectable } from '@nestjs/common';
import {
  AmbulanceStatus,
  AppointmentStatus,
  Prisma,
  Role,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { paginate } from '../common/dto/paginated';
import { humanize, isoDate } from '../common/utils/format';
import {
  AdminListAppointmentsQueryDto,
  CreateBlogDto,
  CreateDepartmentDto,
  CreateDoctorDto,
  CreateTestimonialDto,
  UpdateBlogDto,
  UpdateDepartmentDto,
  UpdateDoctorDto,
  UpdateTestimonialDto,
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Departments ---------------------------------------------------------
  createDepartment(dto: CreateDepartmentDto) {
    return this.prisma.department.create({ data: { id: dto.slug, ...dto } });
  }
  updateDepartment(id: string, dto: UpdateDepartmentDto) {
    return this.prisma.department.update({ where: { id }, data: dto });
  }
  async deleteDepartment(id: string) {
    await this.prisma.department.delete({ where: { id } });
    return { ok: true };
  }

  // --- Doctors -------------------------------------------------------------
  createDoctor(dto: CreateDoctorDto) {
    return this.prisma.doctor.create({ data: dto });
  }
  updateDoctor(id: string, dto: UpdateDoctorDto) {
    return this.prisma.doctor.update({ where: { id }, data: dto });
  }
  async deleteDoctor(id: string) {
    await this.prisma.doctor.delete({ where: { id } });
    return { ok: true };
  }

  // --- Blog ----------------------------------------------------------------
  createBlog(dto: CreateBlogDto) {
    return this.prisma.blogPost.create({
      data: { ...dto, date: new Date(dto.date) },
    });
  }
  updateBlog(id: string, dto: UpdateBlogDto) {
    const { date, ...rest } = dto;
    return this.prisma.blogPost.update({
      where: { id },
      data: { ...rest, ...(date ? { date: new Date(date) } : {}) },
    });
  }
  async deleteBlog(id: string) {
    await this.prisma.blogPost.delete({ where: { id } });
    return { ok: true };
  }

  // --- Testimonials --------------------------------------------------------
  createTestimonial(dto: CreateTestimonialDto) {
    return this.prisma.testimonial.create({ data: dto });
  }
  updateTestimonial(id: string, dto: UpdateTestimonialDto) {
    return this.prisma.testimonial.update({ where: { id }, data: dto });
  }
  async deleteTestimonial(id: string) {
    await this.prisma.testimonial.delete({ where: { id } });
    return { ok: true };
  }

  // --- Appointments --------------------------------------------------------
  async listAppointments(q: AdminListAppointmentsQueryDto) {
    const where: Prisma.AppointmentWhereInput = q.status
      ? { status: q.status }
      : {};
    const [rows, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        include: {
          doctor: { select: { name: true } },
          department: { select: { name: true } },
          patient: { select: { patientId: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      this.prisma.appointment.count({ where }),
    ]);
    const data = rows.map((a) => ({
      id: a.id,
      reference: a.reference,
      name: a.name,
      email: a.email,
      phone: a.phone,
      doctor: a.doctor.name,
      department: a.department.name,
      date: isoDate(a.date),
      time: a.timeSlot,
      type: a.type,
      status: humanize(a.status),
      patientId: a.patient?.patientId ?? null,
      createdAt: a.createdAt,
    }));
    return paginate(data, total, q.page, q.pageSize);
  }
  async updateAppointmentStatus(id: string, status: AppointmentStatus) {
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status },
    });
    return { id: updated.id, status: humanize(updated.status) };
  }

  // --- Contact -------------------------------------------------------------
  listContact() {
    return this.prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }
  markContact(id: string, handled: boolean) {
    return this.prisma.contactMessage.update({
      where: { id },
      data: { handled },
    });
  }

  // --- Ambulance -----------------------------------------------------------
  listAmbulance() {
    return this.prisma.ambulanceRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }
  updateAmbulanceStatus(id: string, status: AmbulanceStatus) {
    return this.prisma.ambulanceRequest.update({
      where: { id },
      data: { status },
    });
  }

  // --- Payments ------------------------------------------------------------
  listPayments() {
    return this.prisma.payment.findMany({ orderBy: { createdAt: 'desc' } });
  }

  // --- Newsletter ----------------------------------------------------------
  listNewsletter() {
    return this.prisma.newsletterSubscriber.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // --- Users ---------------------------------------------------------------
  async listUsers() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: { patient: { select: { patientId: true } } },
    });
    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      patientId: u.patient?.patientId ?? null,
      createdAt: u.createdAt,
    }));
  }
  async updateRole(id: string, role: Role) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { role },
    });
    return { id: user.id, role: user.role };
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import {
  AdminListAppointmentsQueryDto,
  CreateBlogDto,
  CreateDepartmentDto,
  CreateDoctorDto,
  CreateTestimonialDto,
  UpdateAmbulanceStatusDto,
  UpdateBlogDto,
  UpdateContactDto,
  UpdateDepartmentDto,
  UpdateDoctorDto,
  UpdateRoleDto,
  UpdateStatusDto,
  UpdateTestimonialDto,
} from './dto/admin.dto';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  // Departments
  @Post('departments')
  createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.admin.createDepartment(dto);
  }
  @Patch('departments/:id')
  updateDepartment(@Param('id') id: string, @Body() dto: UpdateDepartmentDto) {
    return this.admin.updateDepartment(id, dto);
  }
  @Delete('departments/:id')
  deleteDepartment(@Param('id') id: string) {
    return this.admin.deleteDepartment(id);
  }

  // Doctors
  @Post('doctors')
  createDoctor(@Body() dto: CreateDoctorDto) {
    return this.admin.createDoctor(dto);
  }
  @Patch('doctors/:id')
  updateDoctor(@Param('id') id: string, @Body() dto: UpdateDoctorDto) {
    return this.admin.updateDoctor(id, dto);
  }
  @Delete('doctors/:id')
  deleteDoctor(@Param('id') id: string) {
    return this.admin.deleteDoctor(id);
  }

  // Blog
  @Post('blog')
  createBlog(@Body() dto: CreateBlogDto) {
    return this.admin.createBlog(dto);
  }
  @Patch('blog/:id')
  updateBlog(@Param('id') id: string, @Body() dto: UpdateBlogDto) {
    return this.admin.updateBlog(id, dto);
  }
  @Delete('blog/:id')
  deleteBlog(@Param('id') id: string) {
    return this.admin.deleteBlog(id);
  }

  // Testimonials
  @Post('testimonials')
  createTestimonial(@Body() dto: CreateTestimonialDto) {
    return this.admin.createTestimonial(dto);
  }
  @Patch('testimonials/:id')
  updateTestimonial(@Param('id') id: string, @Body() dto: UpdateTestimonialDto) {
    return this.admin.updateTestimonial(id, dto);
  }
  @Delete('testimonials/:id')
  deleteTestimonial(@Param('id') id: string) {
    return this.admin.deleteTestimonial(id);
  }

  // Appointments
  @Get('appointments')
  listAppointments(@Query() query: AdminListAppointmentsQueryDto) {
    return this.admin.listAppointments(query);
  }
  @Patch('appointments/:id/status')
  updateAppointmentStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.admin.updateAppointmentStatus(id, dto.status);
  }

  // Contact
  @Get('contact')
  listContact() {
    return this.admin.listContact();
  }
  @Patch('contact/:id')
  markContact(@Param('id') id: string, @Body() dto: UpdateContactDto) {
    return this.admin.markContact(id, dto.handled);
  }

  // Ambulance
  @Get('ambulance')
  listAmbulance() {
    return this.admin.listAmbulance();
  }
  @Patch('ambulance/:id/status')
  updateAmbulanceStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAmbulanceStatusDto,
  ) {
    return this.admin.updateAmbulanceStatus(id, dto.status);
  }

  // Payments
  @Get('payments')
  listPayments() {
    return this.admin.listPayments();
  }

  // Newsletter
  @Get('newsletter')
  listNewsletter() {
    return this.admin.listNewsletter();
  }

  // Users
  @Get('users')
  listUsers() {
    return this.admin.listUsers();
  }
  @Patch('users/:id/role')
  updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.admin.updateRole(id, dto.role);
  }
}

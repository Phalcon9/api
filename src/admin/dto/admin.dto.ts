import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  AmbulanceStatus,
  AppointmentStatus,
  Role,
} from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class CreateDepartmentDto {
  @IsString() @MinLength(1) slug: string;
  @IsString() name: string;
  @IsString() icon: string;
  @IsString() tagline: string;
  @IsString() description: string;
  @IsArray() @IsString({ each: true }) highlights: string[];
  @IsArray() @IsString({ each: true }) procedures: string[];
  @IsString() image: string;
  @IsString() accent: string;
  @IsOptional() @IsInt() order?: number;
}
export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {}

export class CreateDoctorDto {
  @IsString() @MinLength(1) id: string;
  @IsString() name: string;
  @IsString() specialty: string;
  @IsString() departmentId: string; // department slug
  @IsInt() experience: number;
  @IsNumber() @Max(5) rating: number;
  @IsString() image: string;
  @IsString() bio: string;
  @IsArray() @IsString({ each: true }) languages: string[];
  @IsArray() @IsString({ each: true }) availability: string[];
  @IsString() credentials: string;
}
export class UpdateDoctorDto extends PartialType(CreateDoctorDto) {}

export class CreateBlogDto {
  @IsString() slug: string;
  @IsString() title: string;
  @IsString() excerpt: string;
  @IsString() category: string;
  @IsString() author: string;
  @IsISO8601() date: string;
  @IsInt() readTime: number;
  @IsString() image: string;
  @IsArray() @IsString({ each: true }) content: string[];
}
export class UpdateBlogDto extends PartialType(CreateBlogDto) {}

export class CreateTestimonialDto {
  @IsString() name: string;
  @IsString() role: string;
  @IsString() quote: string;
  @IsInt() @Max(5) rating: number;
  @IsString() image: string;
  @IsOptional() @IsInt() order?: number;
  @IsOptional() @IsBoolean() published?: boolean;
}
export class UpdateTestimonialDto extends PartialType(CreateTestimonialDto) {}

export class UpdateRoleDto {
  @IsEnum(Role) role: Role;
}
export class UpdateStatusDto {
  @IsEnum(AppointmentStatus) status: AppointmentStatus;
}
export class UpdateContactDto {
  @IsBoolean() handled: boolean;
}
export class UpdateAmbulanceStatusDto {
  @IsEnum(AmbulanceStatus) status: AmbulanceStatus;
}

export class AdminListAppointmentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: AppointmentStatus })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;
}

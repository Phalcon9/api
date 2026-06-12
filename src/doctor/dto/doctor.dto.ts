import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AppointmentStatus, RecordStatus, ResultStatus } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateAppointmentStatusDto {
  @ApiProperty({ enum: AppointmentStatus })
  @IsEnum(AppointmentStatus)
  status: AppointmentStatus;
}

export class CreatePrescriptionDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  medication: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  dosage: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  date?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  refills?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class CreateResultDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  test: string;

  @ApiProperty({ enum: ResultStatus })
  @IsEnum(ResultStatus)
  status: ResultStatus;

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  value: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  date?: string;
}

export class CreateRecordDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(2000)
  summary: string;

  @ApiPropertyOptional({ enum: RecordStatus, default: RecordStatus.REVIEWED })
  @IsOptional()
  @IsEnum(RecordStatus)
  status?: RecordStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601()
  date?: string;
}

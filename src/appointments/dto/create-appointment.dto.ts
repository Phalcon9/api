import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TIME_SLOTS } from '../appointments.constants';

export class CreateAppointmentDto {
  @ApiProperty({ description: 'Department slug.' })
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiProperty({ description: 'Doctor id.' })
  @IsString()
  @IsNotEmpty()
  doctor: string;

  @ApiProperty({ example: '2026-07-15' })
  @IsISO8601()
  date: string;

  @ApiProperty({ enum: TIME_SLOTS })
  @IsIn(TIME_SLOTS as unknown as string[])
  time: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(40)
  phone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;

  @ApiProperty({ enum: ['new', 'returning'] })
  @IsIn(['new', 'returning'])
  patientType: 'new' | 'returning';
}

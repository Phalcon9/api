import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsISO8601, IsOptional } from 'class-validator';
import { TIME_SLOTS } from '../../appointments/appointments.constants';

export class RescheduleDto {
  @ApiPropertyOptional({ example: '2026-09-01' })
  @IsOptional()
  @IsISO8601()
  date?: string;

  @ApiPropertyOptional({ enum: TIME_SLOTS })
  @IsOptional()
  @IsIn(TIME_SLOTS as unknown as string[])
  time?: string;
}

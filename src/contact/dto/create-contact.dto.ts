import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export const CONTACT_REASONS = [
  'General enquiry',
  'Appointment',
  'Billing',
  'Feedback',
] as const;

export class CreateContactDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ enum: CONTACT_REASONS })
  @IsIn(CONTACT_REASONS as unknown as string[])
  reason: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  message: string;
}

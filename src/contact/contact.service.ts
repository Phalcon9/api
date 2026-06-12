import { Injectable } from '@nestjs/common';
import { ContactReason } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';

const REASON_MAP: Record<string, ContactReason> = {
  'General enquiry': 'GENERAL_ENQUIRY',
  Appointment: 'APPOINTMENT',
  Billing: 'BILLING',
  Feedback: 'FEEDBACK',
};

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateContactDto) {
    const message = await this.prisma.contactMessage.create({
      data: {
        name: dto.name,
        email: dto.email,
        reason: REASON_MAP[dto.reason] ?? 'GENERAL_ENQUIRY',
        message: dto.message,
      },
    });
    return { id: message.id, received: true };
  }
}

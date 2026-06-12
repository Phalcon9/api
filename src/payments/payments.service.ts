import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * MOCK payment processor. Validates and records an invoice but stores ONLY
   * the card's last 4 digits — never the full PAN or CVC.
   */
  async pay(dto: CreatePaymentDto, user?: AuthUser) {
    const digits = dto.cardNumber.replace(/\s+/g, '');
    const cardLast4 = digits.slice(-4);
    const lineItems = dto.lineItems.map((li) => ({
      label: li.label,
      amountCents: Math.round(li.amount * 100),
    }));
    const amountCents = lineItems.reduce((sum, li) => sum + li.amountCents, 0);
    const transactionId = await this.generateTransactionId();

    const payment = await this.prisma.payment.create({
      data: {
        transactionId,
        patientId: user?.patientId ?? null,
        cardholderName: dto.cardName,
        cardLast4,
        amountCents,
        status: 'CONFIRMED',
        lineItems: lineItems as unknown as Prisma.InputJsonValue,
      },
    });

    return {
      transactionId: payment.transactionId,
      amountCents,
      status: payment.status,
    };
  }

  private async generateTransactionId(): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const part = Math.random().toString(36).slice(2, 8).toUpperCase();
      const num = 1000 + Math.floor(Math.random() * 9000);
      const candidate = `LC-${part}-${num}`;
      const exists = await this.prisma.payment.findUnique({
        where: { transactionId: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
    }
    throw new Error('Could not generate a unique transaction id');
  }
}

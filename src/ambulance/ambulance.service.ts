import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAmbulanceDto } from './dto/create-ambulance.dto';

@Injectable()
export class AmbulanceService {
  constructor(private readonly prisma: PrismaService) {}

  async dispatch(dto: CreateAmbulanceDto) {
    const etaMinutes = 5 + Math.floor(Math.random() * 8); // 5–12 min
    const unit = `A-${10 + Math.floor(Math.random() * 89)}`;
    const request = await this.prisma.ambulanceRequest.create({
      data: {
        name: dto.name,
        phone: dto.phone,
        address: dto.address,
        description: dto.description ?? null,
        status: 'DISPATCHED',
        unit,
        etaMinutes,
      },
    });
    return {
      id: request.id,
      status: request.status,
      unit,
      etaMinutes,
      crew: '2 paramedics',
    };
  }
}

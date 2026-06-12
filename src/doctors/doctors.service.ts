import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { paginate } from '../common/dto/paginated';
import { ListDoctorsQueryDto } from './dto/list-doctors-query.dto';

const withDeptSlug = {
  include: { department: { select: { slug: true } } },
} satisfies Prisma.DoctorDefaultArgs;

type DoctorRow = Prisma.DoctorGetPayload<typeof withDeptSlug>;

/** Shapes a doctor record to the contract the frontend expects. */
function toDoctorDto(d: DoctorRow) {
  return {
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    departmentSlug: d.department.slug,
    experience: d.experience,
    rating: d.rating,
    image: d.image,
    bio: d.bio,
    languages: d.languages,
    availability: d.availability,
    credentials: d.credentials,
  };
}

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(query: ListDoctorsQueryDto) {
    const { page, pageSize, q, department } = query;
    const where: Prisma.DoctorWhereInput = {
      ...(department ? { department: { slug: department } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { specialty: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.doctor.findMany({
        where,
        ...withDeptSlug,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.doctor.count({ where }),
    ]);

    return paginate(rows.map(toDoctorDto), total, page, pageSize);
  }

  async findById(id: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      ...withDeptSlug,
    });
    if (!doctor) throw new NotFoundException(`Doctor "${id}" not found.`);
    return toDoctorDto(doctor);
  }
}

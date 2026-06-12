import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Mock Google-reviews summary (config, mirrors the original frontend data).
export const googleReviews = {
  rating: 4.9,
  total: 3284,
  breakdown: [
    { stars: 5, percent: 92 },
    { stars: 4, percent: 6 },
    { stars: 3, percent: 1 },
    { stars: 2, percent: 0.5 },
    { stars: 1, percent: 0.5 },
  ],
};

@Injectable()
export class TestimonialsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const testimonials = await this.prisma.testimonial.findMany({
      where: { published: true },
      orderBy: { order: 'asc' },
    });
    return { testimonials, googleReviews };
  }
}

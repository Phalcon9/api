import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('health')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ description: 'Service is up.' })
  check() {
    return {
      status: 'ok',
      service: 'lifecare-api',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('db')
  @ApiOkResponse({ description: 'Database connectivity check.' })
  async db() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      status: 'ok',
      db: 'reachable',
      timestamp: new Date().toISOString(),
    };
  }
}

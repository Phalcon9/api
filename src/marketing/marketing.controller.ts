import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { heroStats, partners, stats } from './marketing.data';

@ApiTags('marketing')
@Public()
@Controller('marketing')
export class MarketingController {
  @Get('stats')
  getStats() {
    return { stats, heroStats };
  }

  @Get('partners')
  getPartners() {
    return partners;
  }
}

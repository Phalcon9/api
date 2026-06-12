import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AmbulanceService } from './ambulance.service';
import { CreateAmbulanceDto } from './dto/create-ambulance.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('ambulance')
@Controller('ambulance')
export class AmbulanceController {
  constructor(private readonly ambulance: AmbulanceService) {}

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post()
  dispatch(@Body() dto: CreateAmbulanceDto) {
    return this.ambulance.dispatch(dto);
  }
}

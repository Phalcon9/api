import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { ListDoctorsQueryDto } from './dto/list-doctors-query.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('doctors')
@Public()
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctors: DoctorsService) {}

  @Get()
  findMany(@Query() query: ListDoctorsQueryDto) {
    return this.doctors.findMany(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.doctors.findById(id);
  }
}

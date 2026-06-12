import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('departments')
@Public()
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departments: DepartmentsService) {}

  @Get()
  findAll() {
    return this.departments.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.departments.findBySlug(slug);
  }
}

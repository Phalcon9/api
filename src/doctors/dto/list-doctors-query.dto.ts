import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ListDoctorsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by department slug.' })
  @IsOptional()
  @IsString()
  department?: string;
}

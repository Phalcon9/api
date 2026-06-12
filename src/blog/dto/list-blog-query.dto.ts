import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ListBlogQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by category ("All" = no filter).' })
  @IsOptional()
  @IsString()
  category?: string;
}

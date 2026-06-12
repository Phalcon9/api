import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { ListBlogQueryDto } from './dto/list-blog-query.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('blog')
@Public()
@Controller('blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get()
  findMany(@Query() query: ListBlogQueryDto) {
    return this.blog.findMany(query);
  }

  @Get('categories')
  categories() {
    return this.blog.categories();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.blog.findBySlug(slug);
  }
}

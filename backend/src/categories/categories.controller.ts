import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CategoriesService, CreateCategoryDto, UpdateCategoryDto, CategoryResponse } from './categories.service';

// DTOs for Swagger documentation
class CreateCategoryDtoSwagger {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
}

class UpdateCategoryDtoSwagger {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
}

class CategoryResponseDtoSwagger {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  isSystem: boolean;
  transactionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

@ApiTags('Categories')
@Controller('categories')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new custom category' })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
    type: CategoryResponseDtoSwagger,
  })
  async create(
    @Request() req,
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryResponse> {
    return this.categoriesService.createCategory(req.user.id, createCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories for the user (including system categories)' })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
    type: [CategoryResponseDtoSwagger],
  })
  async findAll(@Request() req): Promise<CategoryResponse[]> {
    return this.categoriesService.getUserCategories(req.user.id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get category statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
    type: Object,
  })
  async getStats(@Request() req) {
    return this.categoriesService.getCategoryStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific category' })
  @ApiResponse({
    status: 200,
    description: 'Category retrieved successfully',
    type: CategoryResponseDtoSwagger,
  })
  async findOne(@Request() req, @Param('id') id: string): Promise<CategoryResponse> {
    return this.categoriesService.getCategoryById(id, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a custom category' })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully',
    type: CategoryResponseDtoSwagger,
  })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryResponse> {
    return this.categoriesService.updateCategory(id, req.user.id, updateCategoryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a custom category' })
  @ApiResponse({
    status: 200,
    description: 'Category deleted successfully',
  })
  async remove(@Request() req, @Param('id') id: string): Promise<void> {
    return this.categoriesService.deleteCategory(id, req.user.id);
  }

  @Post('seed/system')
  @ApiOperation({ summary: 'Seed system categories (admin only)' })
  @ApiResponse({
    status: 201,
    description: 'System categories seeded successfully',
  })
  async seedSystemCategories(): Promise<void> {
    return this.categoriesService.seedSystemCategories();
  }
}



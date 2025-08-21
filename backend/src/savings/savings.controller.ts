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
import { SavingsService, CreateSavingsGoalDto, UpdateSavingsGoalDto, SavingsGoalResponse } from './savings.service';

// DTOs for Swagger documentation
class SavingsGoalResponseDto {
  id: string;
  title: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline?: Date;
  isActive: boolean;
  progress: number;
  daysRemaining?: number;
  createdAt: Date;
  updatedAt: Date;
}

@ApiTags('Savings Goals')
@Controller('savings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SavingsController {
  constructor(private readonly savingsService: SavingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new savings goal' })
  @ApiResponse({
    status: 201,
    description: 'Savings goal created successfully',
    type: SavingsGoalResponseDto,
  })
  async create(
    @Request() req,
    @Body() createSavingsGoalDto: CreateSavingsGoalDto,
  ): Promise<SavingsGoalResponse> {
    return this.savingsService.createGoal(req.user.id, createSavingsGoalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all savings goals for the user' })
  @ApiResponse({
    status: 200,
    description: 'Savings goals retrieved successfully',
    type: [SavingsGoalResponseDto],
  })
  async findAll(@Request() req): Promise<SavingsGoalResponse[]> {
    return this.savingsService.getUserGoals(req.user.id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get savings goals statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
    type: Object,
  })
  async getStats(@Request() req) {
    return this.savingsService.getGoalStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific savings goal' })
  @ApiResponse({
    status: 200,
    description: 'Savings goal retrieved successfully',
    type: SavingsGoalResponseDto,
  })
  async findOne(@Request() req, @Param('id') id: string): Promise<SavingsGoalResponse> {
    return this.savingsService.getGoalById(id, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a savings goal' })
  @ApiResponse({
    status: 200,
    description: 'Savings goal updated successfully',
    type: SavingsGoalResponseDto,
  })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateSavingsGoalDto: UpdateSavingsGoalDto,
  ): Promise<SavingsGoalResponse> {
    return this.savingsService.updateGoal(id, req.user.id, updateSavingsGoalDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a savings goal' })
  @ApiResponse({
    status: 200,
    description: 'Savings goal deleted successfully',
  })
  async remove(@Request() req, @Param('id') id: string): Promise<void> {
    return this.savingsService.deleteGoal(id, req.user.id);
  }

  @Post(':id/add')
  @ApiOperation({ summary: 'Add money to a savings goal' })
  @ApiResponse({
    status: 200,
    description: 'Money added successfully',
    type: SavingsGoalResponseDto,
  })
  async addMoney(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { amount: number },
  ): Promise<SavingsGoalResponse> {
    return this.savingsService.addToGoal(id, req.user.id, body.amount);
  }

  @Post(':id/withdraw')
  @ApiOperation({ summary: 'Withdraw money from a savings goal' })
  @ApiResponse({
    status: 200,
    description: 'Money withdrawn successfully',
    type: SavingsGoalResponseDto,
  })
  async withdrawMoney(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { amount: number },
  ): Promise<SavingsGoalResponse> {
    return this.savingsService.withdrawFromGoal(id, req.user.id, body.amount);
  }
}

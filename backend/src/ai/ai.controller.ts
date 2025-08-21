import {
  Controller,
  Get,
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
import { AiService, SpendingInsight, FinancialAdvice, SpendingForecast } from './ai.service';
import { TransactionsService } from '../transactions/transactions.service';

// DTOs for Swagger documentation
class SpendingInsightDto {
  category: string;
  currentAmount: number;
  previousAmount: number;
  change: number;
  changePercentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

class FinancialAdviceDto {
  type: 'spending' | 'saving' | 'investment' | 'general';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  action?: string;
}

class SpendingForecastDto {
  category: string;
  predictedAmount: number;
  confidence: number;
  factors: string[];
}

@ApiTags('AI Assistant')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly transactionsService: TransactionsService,
  ) {}

  @Get('insights')
  @ApiOperation({ summary: 'Get spending insights' })
  @ApiResponse({
    status: 200,
    description: 'Spending insights retrieved successfully',
    type: [SpendingInsightDto],
  })
  async getSpendingInsights(@Request() req): Promise<SpendingInsight[]> {
    const transactions = await this.transactionsService.getUserTransactions(req.user.id);
    return this.aiService.analyzeSpending(transactions);
  }

  @Get('advice')
  @ApiOperation({ summary: 'Get financial advice' })
  @ApiResponse({
    status: 200,
    description: 'Financial advice generated successfully',
    type: [FinancialAdviceDto],
  })
  async getFinancialAdvice(@Request() req): Promise<FinancialAdvice[]> {
    const transactions = await this.transactionsService.getUserTransactions(req.user.id);
    const insights = await this.aiService.analyzeSpending(transactions);
    return this.aiService.generateFinancialAdvice(insights);
  }

  @Get('forecast')
  @ApiOperation({ summary: 'Get spending forecast' })
  @ApiResponse({
    status: 200,
    description: 'Spending forecast generated successfully',
    type: [SpendingForecastDto],
  })
  async getSpendingForecast(@Request() req): Promise<SpendingForecast[]> {
    const transactions = await this.transactionsService.getUserTransactions(req.user.id);
    return this.aiService.predictSpending(transactions);
  }

  @Get('savings-tips')
  @ApiOperation({ summary: 'Get savings tips' })
  @ApiResponse({
    status: 200,
    description: 'Savings tips retrieved successfully',
    type: [FinancialAdviceDto],
  })
  async getSavingsTips(): Promise<FinancialAdvice[]> {
    return this.aiService.generateSavingsTips();
  }
}

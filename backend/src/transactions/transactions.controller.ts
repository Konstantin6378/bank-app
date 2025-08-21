import {
  Controller,
  Get,
  Post,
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
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto, TransactionResponseDto } from './dto/transaction.dto';
import { CreateTransferDto, TransferResponseDto } from './dto/transfer.dto';

@ApiTags('Transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiResponse({
    status: 201,
    description: 'Transaction created successfully',
    type: TransactionResponseDto,
  })
  async createTransaction(
    @Request() req,
    @Body() createTransactionDto: CreateTransactionDto,
  ): Promise<TransactionResponseDto> {
    return this.transactionsService.createTransaction(req.user.id, createTransactionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user transactions' })
  @ApiResponse({ status: 200, description: 'Transactions retrieved successfully' })
  async getUserTransactions(@Request() req) {
    return this.transactionsService.getUserTransactions(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  @ApiResponse({ status: 200, description: 'Transaction retrieved successfully' })
  async getTransactionById(@Request() req, @Param('id') id: string) {
    return this.transactionsService.getTransactionById(id, req.user.id);
  }

  @Post('transfer')
  @ApiOperation({ summary: 'Transfer money between users' })
  @ApiResponse({
    status: 201,
    description: 'Transfer initiated successfully',
    type: TransferResponseDto,
  })
  async createTransfer(
    @Request() req,
    @Body() createTransferDto: CreateTransferDto,
  ): Promise<TransferResponseDto> {
    return this.transactionsService.createTransfer(req.user.id, createTransferDto);
  }
}

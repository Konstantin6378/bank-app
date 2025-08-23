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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AccountsService } from './accounts.service';
import {
  CreateAccountDto,
  UpdateAccountDto,
  TransferDto,
  AccountResponseDto,
} from './dto/account.dto';

@ApiTags('accounts')
@Controller('accounts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  // 1. Specific routes first (before parameterized routes)
  @Post('transfer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Transfer money between accounts' })
  @ApiResponse({
    status: 200,
    description: 'Transfer completed successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        transactionId: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request or insufficient funds' })
  @ApiResponse({ status: 404, description: 'One or both accounts not found' })
  async transferBetweenAccounts(
    @Request() req,
    @Body() transferDto: TransferDto,
  ): Promise<{ message: string; transactionId: string }> {
    return this.accountsService.transferBetweenAccounts(
      transferDto.senderAccountId,
      transferDto.receiverAccountId,
      transferDto.amount,
      transferDto.description,
    );
  }

  @Get('transfer/history')
  @ApiOperation({ summary: 'Get user transfer history' })
  @ApiResponse({
    status: 200,
    description: 'User transfer history',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          senderAccountId: { type: 'string' },
          receiverAccountId: { type: 'string' },
          amount: { type: 'number' },
          description: { type: 'string' },
          status: { type: 'string' },
          createdAt: { type: 'string' },
          senderAccount: { type: 'object' },
          receiverAccount: { type: 'object' },
        },
      },
    },
  })
  async getUserTransferHistory(@Request() req) {
    return this.accountsService.getUserTransferHistory(req.user.id);
  }

  @Get('search/email/:email')
  @ApiOperation({ summary: 'Search accounts by user email' })
  @ApiResponse({
    status: 200,
    description: 'Accounts found by email',
    type: [AccountResponseDto],
  })
  @ApiResponse({ status: 404, description: 'No accounts found' })
  async searchAccountsByEmail(@Param('email') email: string) {
    return this.accountsService.searchAccountsByEmail(email);
  }

  @Get('search/phone/:phoneNumber')
  @ApiOperation({ summary: 'Search accounts by user phone number' })
  @ApiResponse({
    status: 200,
    description: 'Accounts found by phone number',
    type: [AccountResponseDto],
  })
  @ApiResponse({ status: 404, description: 'No accounts found' })
  async searchAccountsByPhone(@Param('phoneNumber') phoneNumber: string) {
    return this.accountsService.searchAccountsByPhone(phoneNumber);
  }

  @Get('total-balance')
  @ApiOperation({ summary: 'Get total balance of all user accounts' })
  @ApiResponse({
    status: 200,
    description: 'Total balance and accounts information',
    schema: {
      type: 'object',
      properties: {
        totalBalance: { type: 'number' },
        currency: { type: 'string' },
        accounts: {
          type: 'array',
          items: { type: 'object' }
        }
      }
    }
  })
  async getTotalBalance(@Request() req) {
    return this.accountsService.getTotalBalance(req.user.id);
  }

  @Get('number/:accountNumber')
  @ApiOperation({ summary: 'Get account by account number' })
  @ApiResponse({
    status: 200,
    description: 'Account details',
    type: AccountResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async getAccountByNumber(
    @Param('accountNumber') accountNumber: string,
  ): Promise<AccountResponseDto> {
    return this.accountsService.getAccountByNumber(accountNumber);
  }

  // 2. Basic CRUD routes
  @Post()
  @ApiOperation({ summary: 'Create a new bank account' })
  @ApiResponse({
    status: 201,
    description: 'Account created successfully',
    type: AccountResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createAccount(
    @Request() req,
    @Body() createAccountDto: CreateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountsService.createAccount(req.user.id, createAccountDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all user accounts' })
  @ApiResponse({
    status: 200,
    description: 'List of user accounts',
    type: [AccountResponseDto],
  })
  async getUserAccounts(@Request() req): Promise<AccountResponseDto[]> {
    return this.accountsService.getUserAccounts(req.user.id);
  }

  // 3. Parameterized routes last (to avoid conflicts)
  @Put(':id')
  @ApiOperation({ summary: 'Update account' })
  @ApiResponse({
    status: 200,
    description: 'Account updated successfully',
    type: AccountResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async updateAccount(
    @Request() req,
    @Param('id') id: string,
    @Body() updateAccountDto: UpdateAccountDto,
  ): Promise<AccountResponseDto> {
    return this.accountsService.updateAccount(id, req.user.id, updateAccountDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate account' })
  @ApiResponse({
    status: 200,
    description: 'Account deactivated successfully',
  })
  @ApiResponse({ status: 400, description: 'Cannot deactivate account with balance' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async deactivateAccount(
    @Request() req,
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    return this.accountsService.deactivateAccount(id, req.user.id);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Get account balance' })
  @ApiResponse({
    status: 200,
    description: 'Account balance',
    schema: {
      type: 'object',
      properties: {
        balance: { type: 'number' },
        currency: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async getAccountBalance(
    @Request() req,
    @Param('id') id: string,
  ): Promise<{ balance: number; currency: string }> {
    return this.accountsService.getAccountBalance(id, req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiResponse({
    status: 200,
    description: 'Account details',
    type: AccountResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async getAccountById(
    @Request() req,
    @Param('id') id: string,
  ): Promise<AccountResponseDto> {
    return this.accountsService.getAccountById(id, req.user.id);
  }
}

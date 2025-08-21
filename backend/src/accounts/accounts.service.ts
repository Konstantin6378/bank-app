import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto, UpdateAccountDto, AccountResponseDto, AccountType } from './dto/account.dto';

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  async createAccount(userId: string, createAccountDto: CreateAccountDto): Promise<AccountResponseDto> {
    // Check if user already has an account of this type
    const existingAccount = await this.prisma.account.findFirst({
      where: {
        userId,
        accountType: createAccountDto.accountType,
        isActive: true,
      },
    });

    if (existingAccount) {
      throw new BadRequestException(`User already has a ${createAccountDto.accountType.toLowerCase()} account`);
    }

    // Generate unique account number
    const accountNumber = await this.generateUniqueAccountNumber();

    const account = await this.prisma.account.create({
      data: {
        userId,
        accountNumber,
        accountType: createAccountDto.accountType,
        balance: createAccountDto.initialBalance || 0,
        currency: createAccountDto.currency || 'USD',
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return this.formatAccountResponse(account);
  }

  async getUserAccounts(userId: string): Promise<AccountResponseDto[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        userId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return accounts.map(account => this.formatAccountResponse(account));
  }

  async getAccountById(accountId: string, userId: string): Promise<AccountResponseDto> {
    const account = await this.prisma.account.findFirst({
      where: {
        id: accountId,
        userId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return this.formatAccountResponse(account);
  }

  async getAccountByNumber(accountNumber: string): Promise<AccountResponseDto> {
    const account = await this.prisma.account.findFirst({
      where: {
        accountNumber,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return this.formatAccountResponse(account);
  }

  async updateAccount(accountId: string, userId: string, updateAccountDto: UpdateAccountDto): Promise<AccountResponseDto> {
    const account = await this.prisma.account.findFirst({
      where: {
        id: accountId,
        userId,
        isActive: true,
      },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    const updatedAccount = await this.prisma.account.update({
      where: { id: accountId },
      data: updateAccountDto,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return this.formatAccountResponse(updatedAccount);
  }

  async deactivateAccount(accountId: string, userId: string): Promise<{ message: string }> {
    const account = await this.prisma.account.findFirst({
      where: {
        id: accountId,
        userId,
        isActive: true,
      },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    if (Number(account.balance) > 0) {
      throw new BadRequestException('Cannot deactivate account with positive balance');
    }

    await this.prisma.account.update({
      where: { id: accountId },
      data: { isActive: false },
    });

    return { message: 'Account deactivated successfully' };
  }

  async getAccountBalance(accountId: string, userId: string): Promise<{ balance: number; currency: string }> {
    const account = await this.prisma.account.findFirst({
      where: {
        id: accountId,
        userId,
        isActive: true,
      },
      select: {
        balance: true,
        currency: true,
      },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return {
      balance: Number(account.balance),
      currency: account.currency,
    };
  }

  async transferBetweenAccounts(
    senderAccountId: string,
    receiverAccountId: string,
    amount: number,
    description?: string,
  ): Promise<{ message: string; transactionId: string }> {
    if (senderAccountId === receiverAccountId) {
      throw new BadRequestException('Cannot transfer to the same account');
    }

    if (amount <= 0) {
      throw new BadRequestException('Transfer amount must be positive');
    }

    // Get both accounts with user info
    const [senderAccount, receiverAccount] = await Promise.all([
      this.prisma.account.findUnique({
        where: { id: senderAccountId },
        include: { user: true },
      }),
      this.prisma.account.findUnique({
        where: { id: receiverAccountId },
        include: { user: true },
      }),
    ]);

    if (!senderAccount || !receiverAccount) {
      throw new NotFoundException('One or both accounts not found');
    }

    if (!senderAccount.isActive || !receiverAccount.isActive) {
      throw new BadRequestException('One or both accounts are inactive');
    }

    if (Number(senderAccount.balance) < amount) {
      throw new BadRequestException('Insufficient funds');
    }

    // Perform transfer in transaction
    const result = await this.prisma.$transaction(async (prisma) => {
      // Update sender balance
      await prisma.account.update({
        where: { id: senderAccountId },
        data: { balance: { decrement: amount } },
      });

      // Update receiver balance
      await prisma.account.update({
        where: { id: receiverAccountId },
        data: { balance: { increment: amount } },
      });

      // Create transaction record
      const transaction = await prisma.transaction.create({
        data: {
          userId: senderAccount.userId,
          type: 'TRANSFER',
          amount,
          description: description || `Transfer to ${receiverAccount.user.firstName || receiverAccount.user.email}`,
          currency: senderAccount.currency,
          senderAccountId,
          receiverAccountId,
        },
      });

      return transaction;
    });

    return {
      message: 'Transfer completed successfully',
      transactionId: result.id,
    };
  }

  async getUserTransferHistory(userId: string): Promise<any[]> {
    const transfers = await this.prisma.transaction.findMany({
      where: {
        OR: [
          { userId }, // User's own transactions
          { senderAccount: { userId } }, // Transactions from user's accounts
          { receiverAccount: { userId } }, // Transactions to user's accounts
        ],
        type: 'TRANSFER',
      },
      include: {
        senderAccount: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        receiverAccount: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return transfers.map(transfer => ({
      id: transfer.id,
      senderAccountId: transfer.senderAccountId,
      receiverAccountId: transfer.receiverAccountId,
      amount: Number(transfer.amount),
      description: transfer.description,
      status: 'completed', // All transfers are completed in our system
      createdAt: transfer.createdAt,
      senderAccount: transfer.senderAccount,
      receiverAccount: transfer.receiverAccount,
    }));
  }

  async searchAccountsByEmail(email: string): Promise<AccountResponseDto[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        user: {
          email: {
            contains: email,
            mode: 'insensitive',
          },
        },
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return accounts.map(account => this.formatAccountResponse(account));
  }

  async searchAccountsByPhone(phoneNumber: string): Promise<AccountResponseDto[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        user: {
          phoneNumber: {
            contains: phoneNumber,
            mode: 'insensitive',
          },
        },
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return accounts.map(account => this.formatAccountResponse(account));
  }

  private async generateUniqueAccountNumber(): Promise<string> {
    let accountNumber: string;
    let isUnique = false;

    while (!isUnique) {
      // Generate 10-digit account number
      accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
      
      const existing = await this.prisma.account.findUnique({
        where: { accountNumber },
      });

      if (!existing) {
        isUnique = true;
      }
    }

    return accountNumber;
  }

  private formatAccountResponse(account: any): AccountResponseDto {
    return {
      id: account.id,
      accountNumber: account.accountNumber,
      accountType: account.accountType,
      balance: Number(account.balance),
      currency: account.currency,
      isActive: account.isActive,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      user: {
        id: account.user.id,
        email: account.user.email,
        firstName: account.user.firstName,
        lastName: account.user.lastName,
      },
    };
  }
}

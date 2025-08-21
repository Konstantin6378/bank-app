import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto, TransactionResponseDto, LocalTransactionType } from './dto/transaction.dto';
import { CreateTransferDto, TransferResponseDto } from './dto/transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async createTransaction(
    userId: string,
    createTransactionDto: CreateTransactionDto,
  ): Promise<TransactionResponseDto> {
    const { amount, type, currency, category, description } = createTransactionDto;

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user has enough balance for expense
    if (type === 'EXPENSE' || type === 'WITHDRAWAL') {
      if (Number(user.balance) < amount) {
        throw new BadRequestException('Insufficient balance');
      }
    }

    // Use transaction to ensure data consistency
    const result = await this.prisma.$transaction(async (prisma) => {
      // Create transaction record
      const transaction = await prisma.transaction.create({
        data: {
          amount,
          currency,
          type: type as any, // Type assertion for now
          categoryId: category,
          description,
          userId,
        },
      });

      // Update user balance
      if (type === 'INCOME' || type === 'DEPOSIT') {
        await prisma.user.update({
          where: { id: userId },
          data: { balance: { increment: amount } },
        });
      } else if (type === 'EXPENSE' || type === 'WITHDRAWAL') {
        await prisma.user.update({
          where: { id: userId },
          data: { balance: { decrement: amount } },
        });
      }
      // TRANSFER type is handled by AccountsService

      return transaction;
    });

    return {
      id: result.id,
      amount: Number(result.amount),
      currency: result.currency,
      type: result.type as LocalTransactionType,
      category: result.categoryId ? {
        id: result.categoryId,
        name: '', // Will be populated by include
        color: '',
        icon: '',
      } : undefined,
      description: result.description,
      userId: result.userId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  async getUserTransactions(userId: string) {
    return this.prisma.transaction.findMany({
      where: {
        userId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getTransactionById(id: string, userId: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
          },
        },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async createTransfer(userId: string, createTransferDto: CreateTransferDto): Promise<TransferResponseDto> {
    const { senderAccountId, receiverAccountNumber, amount, description, currency } = createTransferDto;

    // Use transaction to ensure data consistency
    const result = await this.prisma.$transaction(async (prisma) => {
      // 1. Find sender account and verify ownership
      const senderAccount = await prisma.account.findFirst({
        where: {
          id: senderAccountId,
          userId,
          isActive: true,
        },
      });

      if (!senderAccount) {
        throw new NotFoundException('Sender account not found or inactive');
      }

      // 2. Find receiver account by account number
      const receiverAccount = await prisma.account.findFirst({
        where: {
          accountNumber: receiverAccountNumber,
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

      if (!receiverAccount) {
        throw new NotFoundException('Receiver account not found');
      }

      if (senderAccount.id === receiverAccount.id) {
        throw new BadRequestException('Cannot transfer to the same account');
      }

      // 3. Check if sender has enough available balance (balance - reserved)
      const availableBalance = Number(senderAccount.balance) - Number(senderAccount.reservedAmount);
      if (availableBalance < amount) {
        throw new BadRequestException('Insufficient available balance');
      }

      // 4. Create pending transaction
      const transaction = await prisma.transaction.create({
        data: {
          userId,
          type: 'TRANSFER' as any,
          amount,
          currency: currency || senderAccount.currency,
          description: description || `Transfer to ${receiverAccount.accountNumber}`,
          senderAccountId: senderAccount.id,
          receiverAccountId: receiverAccount.id,
          status: 'PENDING',
        },
      });

      // 5. Reserve amount on sender account
      await prisma.account.update({
        where: { id: senderAccount.id },
        data: {
          reservedAmount: { increment: amount },
        },
      });

      // 6. Process the transfer
      try {
        // Deduct from sender's reserved amount and balance
        await prisma.account.update({
          where: { id: senderAccount.id },
          data: {
            balance: { decrement: amount },
            reservedAmount: { decrement: amount },
          },
        });

        // Add to receiver's balance
        await prisma.account.update({
          where: { id: receiverAccount.id },
          data: {
            balance: { increment: amount },
          },
        });

        // Update transaction status to completed
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { status: 'COMPLETED' },
        });

        return transaction;
      } catch (error) {
        // If anything fails, revert the reservation
        await prisma.account.update({
          where: { id: senderAccount.id },
          data: {
            reservedAmount: { decrement: amount },
          },
        });

        // Mark transaction as failed
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { status: 'FAILED' },
        });

        throw new BadRequestException('Transfer failed. Please try again.');
      }
    });

    return {
      id: result.id,
      amount: Number(result.amount),
      currency: result.currency,
      status: result.status,
      senderAccountId: result.senderAccountId!,
      receiverAccountId: result.receiverAccountId!,
      description: result.description,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }
}

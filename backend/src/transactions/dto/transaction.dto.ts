import { IsString, IsNumber, IsEnum, IsOptional, Min, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// Local enum for TransactionType since Prisma client might not be updated yet
export enum LocalTransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER',
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
}

export class CreateTransactionDto {
  @ApiProperty({ example: 100.50 })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';

  @ApiProperty({ enum: LocalTransactionType, example: LocalTransactionType.EXPENSE })
  @IsEnum(LocalTransactionType)
  type: LocalTransactionType;

  @ApiProperty({ example: 'category-id', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ example: 'Payment for services', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class TransactionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  type: LocalTransactionType;

  @ApiProperty()
  category?: {
    id: string;
    name: string;
    color: string;
    icon?: string;
  };

  @ApiProperty()
  description?: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class CreateTransferDto {
  @ApiProperty({ description: 'ID счета отправителя' })
  @IsString()
  @IsUUID()
  senderAccountId: string;

  @ApiProperty({ description: 'Номер счета получателя' })
  @IsString()
  receiverAccountNumber: string;

  @ApiProperty({ description: 'Сумма перевода', example: 100.50 })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ description: 'Описание перевода', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Валюта', example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string = 'USD';
}

export class TransferResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  amount: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  senderAccountId: string;

  @ApiProperty()
  receiverAccountId: string;

  @ApiProperty()
  description?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class TransferStatusDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  message: string;
}


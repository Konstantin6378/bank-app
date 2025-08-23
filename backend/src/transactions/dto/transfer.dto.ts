import { IsString, IsNumber, IsOptional, Min, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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




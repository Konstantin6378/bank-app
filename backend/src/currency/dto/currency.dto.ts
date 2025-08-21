import { IsString, IsNumber, IsNotEmpty, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConvertCurrencyDto {
  @ApiProperty({
    description: 'Source currency code',
    example: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'RUB', 'JPY', 'CNY', 'CAD', 'AUD'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['USD', 'EUR', 'GBP', 'RUB', 'JPY', 'CNY', 'CAD', 'AUD'])
  fromCurrency: string;

  @ApiProperty({
    description: 'Target currency code',
    example: 'EUR',
    enum: ['USD', 'EUR', 'GBP', 'RUB', 'JPY', 'CNY', 'CAD', 'AUD'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['USD', 'EUR', 'GBP', 'RUB', 'JPY', 'CNY', 'CAD', 'AUD'])
  toCurrency: string;

  @ApiProperty({
    description: 'Amount to convert',
    example: 100.50,
    minimum: 0.01,
  })
  @IsNumber()
  @IsNotEmpty()
  amount: number;
}

export class CurrencyResponseDto {
  @ApiProperty()
  fromCurrency: string;

  @ApiProperty()
  toCurrency: string;

  @ApiProperty()
  originalAmount: number;

  @ApiProperty()
  convertedAmount: number;

  @ApiProperty()
  exchangeRate: number;

  @ApiProperty()
  lastUpdated: Date;
}

export class ExchangeRateDto {
  @ApiProperty()
  currency: string;

  @ApiProperty()
  rate: number;

  @ApiProperty()
  lastUpdated: Date;
}

import { IsString, IsOptional, IsNumber, IsEnum, Min, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AccountType {
  CURRENT = 'CURRENT',
  SAVINGS = 'SAVINGS',
  BUSINESS = 'BUSINESS',
}

export class CreateAccountDto {
  @ApiProperty({ 
    enum: AccountType, 
    example: AccountType.CURRENT,
    description: 'Type of account to create' 
  })
  @IsEnum(AccountType)
  accountType: AccountType;

  @ApiProperty({ 
    example: 1000.00, 
    required: false,
    description: 'Initial balance for the account' 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  initialBalance?: number;

  @ApiProperty({ 
    example: 'USD', 
    required: false,
    default: 'USD',
    description: 'Currency for the account' 
  })
  @IsOptional()
  @IsString()
  currency?: string;
}

export class UpdateAccountDto {
  @ApiProperty({ 
    example: 'My Savings Account', 
    required: false,
    description: 'Custom name for the account' 
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ 
    example: true, 
    required: false,
    description: 'Whether the account is active' 
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class TransferDto {
  @ApiProperty({ 
    example: '1234567890', 
    description: 'Account number to transfer from' 
  })
  @IsString()
  senderAccountId: string;

  @ApiProperty({ 
    example: '0987654321', 
    description: 'Account number to transfer to' 
  })
  @IsString()
  receiverAccountId: string;

  @ApiProperty({ 
    example: 100.00, 
    description: 'Amount to transfer' 
  })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ 
    example: 'Payment for services', 
    required: false,
    description: 'Description of the transfer' 
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class AccountResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  accountNumber: string;

  @ApiProperty({ enum: AccountType })
  accountType: AccountType;

  @ApiProperty()
  balance: number;

  @ApiProperty()
  currency: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  };
}

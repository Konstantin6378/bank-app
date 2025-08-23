import { IsEmail, IsString, MinLength, IsOptional, IsPhoneNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsStrongPassword } from '../../common/validators/strong-password.validator';

export class RegisterDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ 
    example: 'MySecure123!', 
    description: 'Пароль должен содержать минимум 8 символов, включая заглавную букву, строчную букву, цифру и специальный символ',
    minLength: 8 
  })
  @IsString()
  @IsStrongPassword()
  password: string;

  @ApiProperty({ 
    example: '+79001234567', 
    description: 'Номер телефона в российском формате (+7XXXXXXXXXX)',
    required: true
  })
  @IsPhoneNumber('RU', { message: 'Номер телефона должен быть в российском формате (+7XXXXXXXXXX)' })
  phoneNumber: string;

  @ApiProperty({ example: 'John', required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ example: 'Doe', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  password: string;
}

export class AuthResponseDto {
  @ApiProperty()
  access_token: string;

  @ApiProperty()
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    balance: number;
  };
}


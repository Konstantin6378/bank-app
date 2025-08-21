import { IsString, IsOptional, IsPhoneNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ description: 'Имя пользователя', required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ description: 'Фамилия пользователя', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ 
    description: 'Номер телефона в формате +7XXXXXXXXXX', 
    required: false,
    example: '+79001234567'
  })
  @IsOptional()
  @IsPhoneNumber('RU', { message: 'Номер телефона должен быть в российском формате (+7XXXXXXXXXX)' })
  phoneNumber?: string;
}


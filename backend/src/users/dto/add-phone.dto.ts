import { IsPhoneNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddPhoneNumberDto {
  @ApiProperty({ 
    example: '+79001234567', 
    description: 'Уникальный номер телефона в российском формате (+7XXXXXXXXXX)'
  })
  @IsPhoneNumber('RU', { message: 'Номер телефона должен быть в российском формате (+7XXXXXXXXXX)' })
  phoneNumber: string;
}





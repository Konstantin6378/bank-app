import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrencyService } from './currency.service';
import { ConvertCurrencyDto, CurrencyResponseDto, ExchangeRateDto } from './dto/currency.dto';

@ApiTags('Currency')
@Controller('currency')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Post('convert')
  @ApiOperation({ summary: 'Convert currency' })
  @ApiResponse({ 
    status: 200, 
    description: 'Currency converted successfully',
    type: CurrencyResponseDto,
  })
  async convertCurrency(@Body() convertCurrencyDto: ConvertCurrencyDto): Promise<CurrencyResponseDto> {
    return this.currencyService.convertCurrency(convertCurrencyDto);
  }

  @Get('rates')
  @ApiOperation({ summary: 'Get latest exchange rates' })
  @ApiResponse({ 
    status: 200, 
    description: 'Exchange rates retrieved successfully',
    type: [ExchangeRateDto],
  })
  async getLatestRates(
    @Query('base') baseCurrency: string = 'USD',
  ): Promise<ExchangeRateDto[]> {
    return this.currencyService.getLatestRates(baseCurrency);
  }

  @Get('currencies')
  @ApiOperation({ summary: 'Get supported currencies' })
  @ApiResponse({ 
    status: 200, 
    description: 'Supported currencies retrieved successfully',
    type: [String],
  })
  async getSupportedCurrencies(): Promise<string[]> {
    return this.currencyService.getSupportedCurrencies();
  }
}

import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

export interface ExchangeRate {
  currency: string;
  rate: number;
  lastUpdated: Date;
}

export interface ConversionRequest {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
}

export interface ConversionResponse {
  fromCurrency: string;
  toCurrency: string;
  originalAmount: number;
  convertedAmount: number;
  exchangeRate: number;
  lastUpdated: Date;
}

@Injectable()
export class CurrencyService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://v6.exchangerate-api.com/v6';
  private exchangeRates: Map<string, ExchangeRate> = new Map();
  private lastUpdate: Date | null = null;
  private readonly updateInterval = 1000 * 60 * 60; // 1 hour

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiKey = this.configService.get<string>('EXCHANGE_RATES_API_KEY');
    if (!this.apiKey) {
      console.warn('EXCHANGE_RATES_API_KEY not provided. Currency conversion will be limited.');
    }
  }

  async convertCurrency(request: ConversionRequest): Promise<ConversionResponse> {
    try {
      const { fromCurrency, toCurrency, amount } = request;

      if (fromCurrency === toCurrency) {
        return {
          fromCurrency,
          toCurrency,
          originalAmount: amount,
          convertedAmount: amount,
          exchangeRate: 1,
          lastUpdated: new Date(),
        };
      }

      const exchangeRate = await this.getExchangeRate(fromCurrency, toCurrency);
      const convertedAmount = amount * exchangeRate;

      return {
        fromCurrency,
        toCurrency,
        originalAmount: amount,
        convertedAmount: Number(convertedAmount.toFixed(2)),
        exchangeRate: Number(exchangeRate.toFixed(6)),
        lastUpdated: new Date(),
      };
    } catch (error) {
      throw new HttpException(
        `Failed to convert currency: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    const cacheKey = `${fromCurrency}_${toCurrency}`;
    const cached = this.exchangeRates.get(cacheKey);

    // Check if we have a cached rate that's still valid
    if (cached && this.isRateValid(cached.lastUpdated)) {
      return cached.rate;
    }

    // Fetch new rate from API
    const rate = await this.fetchExchangeRate(fromCurrency, toCurrency);
    
    // Cache the new rate
    this.exchangeRates.set(cacheKey, {
      currency: toCurrency,
      rate,
      lastUpdated: new Date(),
    });

    return rate;
  }

  private async fetchExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (!this.apiKey) {
      // Fallback to mock rates for development
      return this.getMockExchangeRate(fromCurrency, toCurrency);
    }

    try {
      const url = `${this.baseUrl}/${this.apiKey}/pair/${fromCurrency}/${toCurrency}`;
      const response = await firstValueFrom(this.httpService.get(url));
      
      if (response.data.result === 'success') {
        return response.data.conversion_rate;
      } else {
        throw new Error(`API returned error: ${response.data.error_type}`);
      }
    } catch (error) {
      console.error('Failed to fetch exchange rate from API:', error);
      // Fallback to mock rates
      return this.getMockExchangeRate(fromCurrency, toCurrency);
    }
  }

  private getMockExchangeRate(fromCurrency: string, toCurrency: string): number {
    // Mock exchange rates for development/testing
    const mockRates: { [key: string]: number } = {
      'USD_EUR': 0.85,
      'USD_GBP': 0.73,
      'USD_RUB': 75.0,
      'EUR_USD': 1.18,
      'EUR_GBP': 0.86,
      'EUR_RUB': 88.0,
      'GBP_USD': 1.37,
      'GBP_EUR': 1.16,
      'GBP_RUB': 102.0,
      'RUB_USD': 0.013,
      'RUB_EUR': 0.011,
      'RUB_GBP': 0.0098,
    };

    const key = `${fromCurrency}_${toCurrency}`;
    if (mockRates[key]) {
      return mockRates[key];
    }

    // If no direct rate, try to calculate through USD
    if (fromCurrency !== 'USD' && toCurrency !== 'USD') {
      const fromToUSD = mockRates[`${fromCurrency}_USD`];
      const usdToTo = mockRates[`USD_${toCurrency}`];
      
      if (fromToUSD && usdToTo) {
        return fromToUSD * usdToTo;
      }
    }

    // Default fallback
    return 1.0;
  }

  private isRateValid(lastUpdated: Date): boolean {
    if (!this.lastUpdate) return false;
    return Date.now() - lastUpdated.getTime() < this.updateInterval;
  }

  async getSupportedCurrencies(): Promise<string[]> {
    return ['USD', 'EUR', 'GBP', 'RUB', 'JPY', 'CNY', 'CAD', 'AUD'];
  }

  async getLatestRates(baseCurrency: string = 'USD'): Promise<ExchangeRate[]> {
    const currencies = await this.getSupportedCurrencies();
    const rates: ExchangeRate[] = [];

    for (const currency of currencies) {
      if (currency !== baseCurrency) {
        const rate = await this.getExchangeRate(baseCurrency, currency);
        rates.push({
          currency,
          rate,
          lastUpdated: new Date(),
        });
      }
    }

    return rates;
  }
}

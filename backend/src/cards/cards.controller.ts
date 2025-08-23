import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  UseGuards,
  Request,
  Body,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CardsService } from './cards.service';
import { CardType } from '@prisma/client';

@ApiTags('Cards')
@Controller('cards')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new card' })
  @ApiResponse({ status: 201, description: 'Card created successfully' })
  async createCard(
    @Request() req,
    @Body() data: { 
      cardType?: CardType; 
      name?: string; 
      spendingLimit?: number;
      cardStyle?: string;
    },
  ) {
    return this.cardsService.createCard(
      req.user.id, 
      data.cardType, 
      data.name, 
      data.spendingLimit,
      data.cardStyle
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get user cards' })
  @ApiResponse({ status: 200, description: 'Cards retrieved successfully' })
  async getUserCards(@Request() req) {
    return this.cardsService.getUserCards(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get card by ID' })
  @ApiResponse({ status: 200, description: 'Card retrieved successfully' })
  async getCardById(@Request() req, @Param('id') id: string) {
    return this.cardsService.getCardById(id, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate card' })
  @ApiResponse({ status: 200, description: 'Card deactivated successfully' })
  async deactivateCard(@Request() req, @Param('id') id: string) {
    return this.cardsService.deactivateCard(id, req.user.id);
  }
}

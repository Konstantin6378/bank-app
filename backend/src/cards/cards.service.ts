import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CardType } from '@prisma/client';

@Injectable()
export class CardsService {
  constructor(private prisma: PrismaService) {}

  private generateCardNumber(): string {
    // Generate a 16-digit card number
    const digits = '0123456789';
    let cardNumber = '';
    for (let i = 0; i < 16; i++) {
      cardNumber += digits.charAt(Math.floor(Math.random() * digits.length));
    }
    return cardNumber;
  }

  private generateCVV(): string {
    // Generate a 3-digit CVV
    const digits = '0123456789';
    let cvv = '';
    for (let i = 0; i < 3; i++) {
      cvv += digits.charAt(Math.floor(Math.random() * digits.length));
    }
    return cvv;
  }

  async createCard(
    userId: string, 
    cardType: CardType = CardType.VIRTUAL,
    name?: string,
    spendingLimit?: number,
    cardStyle?: string
  ) {
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 3);

    const card = await this.prisma.card.create({
      data: {
        cardNumber: this.generateCardNumber(),
        cardType,
        expiryDate,
        cvv: this.generateCVV(),
        isVirtual: cardType === CardType.VIRTUAL,
        name: name || `${cardType} Card`,
        spendingLimit: spendingLimit ? spendingLimit : null,
        cardStyle: cardStyle || 'MINIMAL',
        balance: 0,
        userId,
      },
    });

    return {
      id: card.id,
      cardNumber: card.cardNumber,
      cardType: card.cardType,
      expiryDate: card.expiryDate,
      isActive: card.isActive,
      isVirtual: card.isVirtual,
      name: card.name,
      spendingLimit: card.spendingLimit,
      cardStyle: card.cardStyle,
      balance: card.balance,
      createdAt: card.createdAt,
    };
  }

  async getUserCards(userId: string) {
    const cards = await this.prisma.card.findMany({
      where: { userId },
      select: {
        id: true,
        cardNumber: true,
        cardType: true,
        expiryDate: true,
        isActive: true,
        isVirtual: true,
        name: true,
        spendingLimit: true,
        cardStyle: true,
        balance: true,
        createdAt: true,
      },
    });

    return cards.map(card => ({
      ...card,
      cardNumber: card.cardNumber.replace(/(\d{4})(?=\d)/g, '$1 '),
    }));
  }

  async getCardById(id: string, userId: string) {
    const card = await this.prisma.card.findFirst({
      where: {
        id,
        userId,
      },
      select: {
        id: true,
        cardNumber: true,
        cardType: true,
        expiryDate: true,
        cvv: true,
        isActive: true,
        isVirtual: true,
        name: true,
        spendingLimit: true,
        cardStyle: true,
        balance: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    return card;
  }

  async deactivateCard(id: string, userId: string) {
    const card = await this.prisma.card.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    return this.prisma.card.update({
      where: { id },
      data: { isActive: false },
    });
  }
}

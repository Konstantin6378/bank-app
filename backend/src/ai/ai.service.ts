import { Injectable } from '@nestjs/common';
import { Transaction } from '@prisma/client';

export interface SpendingInsight {
  category: string;
  currentAmount: number;
  previousAmount: number;
  change: number;
  changePercentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface FinancialAdvice {
  type: 'spending' | 'saving' | 'investment' | 'general';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  action?: string;
}

export interface SpendingForecast {
  category: string;
  predictedAmount: number;
  confidence: number;
  factors: string[];
}

@Injectable()
export class AiService {
  async analyzeSpending(transactions: Transaction[]): Promise<SpendingInsight[]> {
    const insights: SpendingInsight[] = [];
    
    // Get unique categories from transactions
    const categories = [...new Set(transactions.map(t => t.categoryId).filter(Boolean))];
    
    for (const categoryId of categories) {
      const currentMonth = this.getCurrentMonthTransactions(transactions, categoryId);
      const previousMonth = this.getPreviousMonthTransactions(transactions, categoryId);
      
      const currentAmount = this.calculateTotalAmount(currentMonth);
      const previousAmount = this.calculateTotalAmount(previousMonth);
      
      if (currentAmount > 0 || previousAmount > 0) {
        const change = currentAmount - previousAmount;
        const changePercentage = previousAmount > 0 ? (change / previousAmount) * 100 : 0;
        
        insights.push({
          category: categoryId || 'Без категории',
          currentAmount,
          previousAmount,
          change,
          changePercentage,
          trend: this.determineTrend(changePercentage),
        });
      }
    }
    
    // If no insights, return default ones
    if (insights.length === 0) {
      insights.push({
        category: 'Общие расходы',
        currentAmount: 0,
        previousAmount: 0,
        change: 0,
        changePercentage: 0,
        trend: 'stable',
      });
    }
    
    return insights;
  }

  async generateFinancialAdvice(insights: SpendingInsight[]): Promise<FinancialAdvice[]> {
    const advice: FinancialAdvice[] = [];
    
    // Analyze spending trends
    const highSpendingCategories = insights.filter(
      insight => insight.trend === 'increasing' && insight.changePercentage > 20
    );
    
    const decreasingCategories = insights.filter(
      insight => insight.trend === 'decreasing' && insight.changePercentage < -10
    );
    
    // Generate advice based on insights
    if (highSpendingCategories.length > 0) {
      const category = highSpendingCategories[0];
      advice.push({
        type: 'spending',
        title: 'Внимание к расходам',
        description: `Ваши расходы на ${this.getCategoryName(category.category)} выросли на ${Math.abs(category.changePercentage).toFixed(1)}% по сравнению с прошлым месяцем.`,
        priority: 'high',
        actionable: true,
        action: 'Рассмотрите возможность сокращения расходов в этой категории',
      });
    }
    
    if (decreasingCategories.length > 0) {
      const category = decreasingCategories[0];
      advice.push({
        type: 'saving',
        title: 'Отличная экономия!',
        description: `Вы сократили расходы на ${this.getCategoryName(category.category)} на ${Math.abs(category.changePercentage).toFixed(1)}%.`,
        priority: 'medium',
        actionable: false,
      });
    }
    
    // General financial advice
    const totalCurrent = insights.reduce((sum, insight) => sum + insight.currentAmount, 0);
    const totalPrevious = insights.reduce((sum, insight) => sum + insight.previousAmount, 0);
    
    if (totalCurrent > totalPrevious * 1.1) {
      advice.push({
        type: 'general',
        title: 'Общие расходы растут',
        description: 'Ваши общие расходы выросли более чем на 10%. Рекомендуем пересмотреть бюджет.',
        priority: 'high',
        actionable: true,
        action: 'Составьте детальный план расходов на следующий месяц',
      });
    }
    
    // Savings advice
    advice.push({
      type: 'saving',
      title: 'Совет по сбережениям',
      description: 'Попробуйте правило 50/30/20: 50% на необходимые расходы, 30% на желания, 20% на сбережения.',
      priority: 'medium',
      actionable: true,
      action: 'Настройте автоматические переводы на сбережения',
    });
    
    return advice;
  }

  async predictSpending(transactions: Transaction[]): Promise<SpendingForecast[]> {
    const forecasts: SpendingForecast[] = [];
    
    // Get unique categories from transactions
    const categories = [...new Set(transactions.map(t => t.categoryId).filter(Boolean))];
    
    for (const categoryId of categories) {
      const categoryTransactions = transactions.filter(t => t.categoryId === categoryId);
      
      if (categoryTransactions.length >= 3) {
        const monthlyData = this.getMonthlyData(categoryTransactions, categoryId);
        const prediction = this.calculatePrediction(monthlyData);
        
        forecasts.push({
          category: categoryId,
          predictedAmount: prediction.amount,
          confidence: prediction.confidence,
          factors: prediction.factors,
        });
      }
    }
    
    return forecasts;
  }

  async generateSavingsTips(): Promise<FinancialAdvice[]> {
    return [
      {
        type: 'saving',
        title: 'Автоматические сбережения',
        description: 'Настройте автоматический перевод 10% от каждого дохода на отдельный счет.',
        priority: 'high',
        actionable: true,
        action: 'Настроить автоматические переводы',
      },
      {
        type: 'saving',
        title: 'Правило 24 часов',
        description: 'Перед крупной покупкой подождите 24 часа. Это поможет избежать импульсных трат.',
        priority: 'medium',
        actionable: true,
        action: 'Применить к следующей покупке',
      },
      {
        type: 'saving',
        title: 'Копилка мелочи',
        description: 'Откладывайте мелочь в конце дня. За месяц может накопиться приличная сумма.',
        priority: 'low',
        actionable: true,
        action: 'Начать собирать мелочь',
      },
    ];
  }

  private getCurrentMonthTransactions(transactions: Transaction[], categoryId: string): Transaction[] {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    return transactions.filter(t => 
      t.categoryId === categoryId && 
      new Date(t.createdAt) >= startOfMonth
    );
  }

  private getPreviousMonthTransactions(transactions: Transaction[], categoryId: string): Transaction[] {
    const now = new Date();
    const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    
    return transactions.filter(t => 
      t.categoryId === categoryId && 
      new Date(t.createdAt) >= startOfPreviousMonth &&
      new Date(t.createdAt) <= endOfPreviousMonth
    );
  }

  private calculateTotalAmount(transactions: Transaction[]): number {
    return transactions.reduce((sum, t) => sum + Number(t.amount), 0);
  }

  private determineTrend(changePercentage: number): 'increasing' | 'decreasing' | 'stable' {
    if (changePercentage > 10) return 'increasing';
    if (changePercentage < -10) return 'decreasing';
    return 'stable';
  }

  private getCategoryName(categoryId: string): string {
    // For now, return a generic name since we don't have category names
    // In the future, this could be enhanced to fetch category names from the database
    return categoryId || 'эту категорию';
  }

  private getMonthlyData(transactions: Transaction[], categoryId: string): { month: string; amount: number }[] {
    const monthlyData: { [key: string]: number } = {};
    
    transactions.forEach(t => {
      const date = new Date(t.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + Number(t.amount);
    });
    
    return Object.entries(monthlyData)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  private calculatePrediction(monthlyData: { month: string; amount: number }[]): { amount: number; confidence: number; factors: string[] } {
    if (monthlyData.length < 3) {
      return { amount: 0, confidence: 0, factors: ['Недостаточно данных для прогноза'] };
    }
    
    // Simple linear regression for prediction
    const recentData = monthlyData.slice(-3);
    const totalAmount = recentData.reduce((sum, d) => sum + d.amount, 0);
    const avgAmount = totalAmount / recentData.length;
    
    // Calculate trend
    const trend = recentData[recentData.length - 1].amount - recentData[0].amount;
    const predictedAmount = Math.max(0, avgAmount + trend * 0.5);
    
    // Calculate confidence based on data consistency
    const variance = recentData.reduce((sum, d) => sum + Math.pow(d.amount - avgAmount, 2), 0) / recentData.length;
    const confidence = Math.max(0.3, Math.min(0.9, 1 - Math.sqrt(variance) / avgAmount));
    
    const factors = [
      `Средние расходы за последние 3 месяца: ${avgAmount.toFixed(2)}`,
      `Тренд: ${trend > 0 ? 'рост' : 'снижение'}`,
      `Прогноз на следующий месяц: ${predictedAmount.toFixed(2)}`,
    ];
    
    return { amount: predictedAmount, confidence, factors };
  }
}

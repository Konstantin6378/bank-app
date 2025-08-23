import { Injectable } from '@nestjs/common';
import { Transaction } from '@prisma/client';

export interface SpendingInsight {
  category: string;
  currentAmount: number;
  previousAmount: number;
  change: number;
  changePercentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  avgAmount?: number;
  volatility?: number;
  spendingPattern?: string;
  seasonalFactor?: number;
  riskLevel?: 'low' | 'medium' | 'high';
  recommendations?: string[];
}

export interface FinancialAdvice {
  type: 'spending' | 'saving' | 'investment' | 'general' | 'planning' | 'seasonal' | 'emergency';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  action?: string;
  impact?: 'high' | 'medium' | 'low';
  timeframe?: 'immediate' | 'short' | 'medium' | 'long';
  category?: string;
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
      const categoryTransactions = transactions.filter(t => t.categoryId === categoryId);
      
      if (categoryTransactions.length >= 2) {
        const currentMonth = this.getCurrentMonthTransactions(transactions, categoryId);
        const previousMonth = this.getPreviousMonthTransactions(transactions, categoryId);
        const threeMonthAgo = this.getThreeMonthAgoTransactions(transactions, categoryId);
        
        const currentAmount = this.calculateTotalAmount(currentMonth);
        const previousAmount = this.calculateTotalAmount(previousMonth);
        const threeMonthAmount = this.calculateTotalAmount(threeMonthAgo);
        
        if (currentAmount > 0 || previousAmount > 0) {
          const change = currentAmount - previousAmount;
          const changePercentage = previousAmount > 0 ? (change / previousAmount) * 100 : 0;
          
          // Calculate additional metrics
          const avgAmount = (currentAmount + previousAmount + threeMonthAmount) / 3;
          const volatility = this.calculateVolatility([currentAmount, previousAmount, threeMonthAmount]);
          const spendingPattern = this.analyzeSpendingPattern(categoryTransactions);
          const seasonalFactor = this.getSeasonalFactor(categoryId);
          
          insights.push({
            category: categoryId || 'Без категории',
            currentAmount,
            previousAmount,
            change,
            changePercentage,
            trend: this.determineTrend(changePercentage),
            avgAmount,
            volatility,
            spendingPattern,
            seasonalFactor,
            riskLevel: this.calculateRiskLevel(changePercentage, volatility),
            recommendations: this.generateInsightRecommendations(changePercentage, volatility, spendingPattern),
          });
        }
      }
    }
    
    // If no insights, return default ones with enhanced analysis
    if (insights.length === 0) {
      insights.push(...this.generateDefaultInsights());
    }
    
    // Sort insights by importance (change percentage + volatility)
    return insights.sort((a, b) => {
      const aImportance = Math.abs(a.changePercentage) + (a.volatility || 0);
      const bImportance = Math.abs(b.changePercentage) + (b.volatility || 0);
      return bImportance - aImportance;
    });
  }

  async generateFinancialAdvice(insights: SpendingInsight[]): Promise<FinancialAdvice[]> {
    const advice: FinancialAdvice[] = [];
    
    // Enhanced analysis with new metrics
    const highRiskInsights = insights.filter(insight => insight.riskLevel === 'high');
    const highVolatilityInsights = insights.filter(insight => (insight.volatility || 0) > 0.5);
    const seasonalInsights = insights.filter(insight => (insight.seasonalFactor || 1) > 1.1);
    
    // Generate personalized advice based on risk levels
    if (highRiskInsights.length > 0) {
      const highRiskCategory = highRiskInsights[0];
      advice.push({
        type: 'spending',
        title: '🚨 Высокий финансовый риск',
        description: `Категория "${highRiskCategory.category}" требует особого внимания. Расходы выросли на ${Math.abs(highRiskCategory.changePercentage).toFixed(1)}% с высокой волатильностью ${((highRiskCategory.volatility || 0) * 100).toFixed(1)}%.`,
        priority: 'high',
        actionable: true,
        action: 'Немедленно пересмотрите бюджет и рассмотрите варианты экономии',
        impact: 'high',
        timeframe: 'immediate',
        category: highRiskCategory.category,
      });
    }
    
    // Volatility-based advice
    if (highVolatilityInsights.length > 0) {
      const volatileCategory = highVolatilityInsights[0];
      advice.push({
        type: 'planning',
        title: '📊 Нестабильные расходы',
        description: `Ваши расходы на "${volatileCategory.category}" очень нестабильны (волатильность ${((volatileCategory.volatility || 0) * 100).toFixed(1)}%). Это может затруднить планирование бюджета.`,
        priority: 'medium',
        actionable: true,
        action: 'Создайте резервный фонд для этой категории и планируйте расходы заранее',
        impact: 'medium',
        timeframe: 'short',
        category: volatileCategory.category,
      });
    }
    
    // Seasonal spending advice
    if (seasonalInsights.length > 0) {
      const seasonalCategory = seasonalInsights[0];
      const seasonalIncrease = ((seasonalCategory.seasonalFactor || 1) - 1) * 100;
      advice.push({
        type: 'seasonal',
        title: '📅 Сезонные изменения',
        description: `Расходы на "${seasonalCategory.category}" выросли на ${seasonalIncrease.toFixed(1)}% из-за сезонных факторов. Это нормальное явление.`,
        priority: 'low',
        actionable: true,
        action: 'Учитывайте сезонность при планировании бюджета на следующий год',
        impact: 'low',
        timeframe: 'long',
        category: seasonalCategory.category,
      });
    }
    
    // Pattern-based advice
    insights.forEach(insight => {
      if (insight.spendingPattern === 'Сезонные крупные покупки') {
        advice.push({
          type: 'planning',
          title: '🎯 Планирование крупных покупок',
          description: `Ваши расходы на "${insight.category}" показывают паттерн сезонных крупных покупок.`,
          priority: 'medium',
          actionable: true,
          action: 'Создайте план накопления для крупных покупок в следующем сезоне',
          impact: 'medium',
          timeframe: 'medium',
          category: insight.category,
        });
      } else if (insight.spendingPattern === 'Регулярные мелкие траты') {
        advice.push({
          type: 'saving',
          title: '💡 Мелкие траты накапливаются',
          description: `Мелкие регулярные траты на "${insight.category}" могут накапливаться в значительные суммы.`,
          priority: 'medium',
          actionable: true,
          action: 'Отслеживайте мелкие траты и установите дневные лимиты',
          impact: 'medium',
          timeframe: 'short',
          category: insight.category,
        });
      }
    });
    
    // Overall financial health advice
    const totalCurrent = insights.reduce((sum, insight) => sum + insight.currentAmount, 0);
    const totalPrevious = insights.reduce((sum, insight) => sum + insight.previousAmount, 0);
    const overallChange = ((totalCurrent - totalPrevious) / totalPrevious) * 100;
    
    if (overallChange > 15) {
      advice.push({
        type: 'general',
        title: '⚠️ Общие расходы растут',
        description: `Ваши общие расходы выросли на ${overallChange.toFixed(1)}%. Это может повлиять на финансовую стабильность.`,
        priority: 'high',
        actionable: true,
        action: 'Проведите аудит расходов и определите приоритеты',
        impact: 'high',
        timeframe: 'immediate',
        category: 'Общие расходы',
      });
    } else if (overallChange < -15) {
      advice.push({
        type: 'saving',
        title: '🎉 Отличная экономия!',
        description: `Вы сократили общие расходы на ${Math.abs(overallChange).toFixed(1)}%. Отличная работа по контролю бюджета!`,
        priority: 'low',
        actionable: true,
        action: 'Рассмотрите возможность увеличения сбережений или инвестиций',
        impact: 'low',
        timeframe: 'long',
        category: 'Общие расходы',
      });
    }
    
    // Personalized savings strategy
    const avgVolatility = insights.reduce((sum, insight) => sum + (insight.volatility || 0), 0) / insights.length;
    if (avgVolatility < 0.2) {
      advice.push({
        type: 'saving',
        title: '🎯 Стабильные расходы - время для сбережений',
        description: 'Ваши расходы очень стабильны. Это идеальное время для создания сбережений и инвестиций.',
        priority: 'medium',
        actionable: true,
        action: 'Увеличьте процент сбережений до 25-30% от дохода',
        impact: 'medium',
        timeframe: 'long',
        category: 'Сбережения',
      });
    }
    
    // Emergency fund advice
    const highPriorityAdvice = advice.filter(a => a.priority === 'high').length;
    if (highPriorityAdvice >= 2) {
      advice.push({
        type: 'emergency',
        title: '🚨 Создайте резервный фонд',
        description: 'У вас несколько высокоприоритетных финансовых проблем. Резервный фонд поможет справиться с неожиданными расходами.',
        priority: 'high',
        actionable: true,
        action: 'Отложите 3-6 месячных расходов в резервный фонд',
        impact: 'high',
        timeframe: 'immediate',
        category: 'Резервный фонд',
      });
    }
    
    // Sort advice by priority and impact
    return advice.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const impactOrder = { high: 3, medium: 2, low: 1 };
      
      const aScore = priorityOrder[a.priority] + impactOrder[a.impact || 'low'];
      const bScore = priorityOrder[b.priority] + impactOrder[b.impact || 'low'];
      
      return bScore - aScore;
    });
  }

  async predictSpending(transactions: Transaction[]): Promise<SpendingForecast[]> {
    const forecasts: SpendingForecast[] = [];
    
    // Get unique categories from transactions
    const categories = [...new Set(transactions.map(t => t.categoryId).filter(Boolean))];
    
    for (const categoryId of categories) {
      const categoryTransactions = transactions.filter(t => t.categoryId === categoryId);
      
      if (categoryTransactions.length >= 3) {
        const monthlyData = this.getMonthlyData(categoryTransactions, categoryId);
        const prediction = this.calculateAdvancedPrediction(monthlyData, categoryId);
        
        forecasts.push({
          category: categoryId,
          predictedAmount: prediction.amount,
          confidence: prediction.confidence,
          factors: prediction.factors,
        });
      }
    }
    
    // If no forecasts, generate default ones with smart suggestions
    if (forecasts.length === 0) {
      forecasts.push(...this.generateDefaultForecasts());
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

  private getThreeMonthAgoTransactions(transactions: Transaction[], categoryId: string): Transaction[] {
    const now = new Date();
    const startOfThreeMonthAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const endOfThreeMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, 0);
    
    return transactions.filter(t => 
      t.categoryId === categoryId && 
      new Date(t.createdAt) >= startOfThreeMonthAgo &&
      new Date(t.createdAt) <= endOfThreeMonthAgo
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

  private calculateAdvancedPrediction(monthlyData: { month: string; amount: number }[], categoryId: string): { amount: number; confidence: number; factors: string[] } {
    if (monthlyData.length < 3) {
      return { amount: 0, confidence: 0, factors: ['Недостаточно данных для прогноза'] };
    }
    
    // Enhanced prediction with seasonal adjustments and ML-like features
    const recentData = monthlyData.slice(-6); // Use last 6 months for better analysis
    const totalAmount = recentData.reduce((sum, d) => sum + d.amount, 0);
    const avgAmount = totalAmount / recentData.length;
    
    // Calculate trend with exponential smoothing
    const trend = this.calculateExponentialTrend(recentData);
    
    // Apply seasonal adjustments
    const seasonalAdjustment = this.getSeasonalAdjustment(categoryId);
    
    // Apply inflation adjustment (simulated)
    const inflationAdjustment = this.getInflationAdjustment();
    
    // Calculate predicted amount with all adjustments
    const basePrediction = avgAmount + trend;
    const adjustedPrediction = basePrediction * seasonalAdjustment * inflationAdjustment;
    const predictedAmount = Math.max(0, adjustedPrediction);
    
    // Calculate confidence with multiple factors
    const dataConsistency = this.calculateDataConsistency(recentData);
    const trendStrength = this.calculateTrendStrength(recentData);
    const seasonalConfidence = this.getSeasonalConfidence();
    
    const confidence = Math.max(0.3, Math.min(0.95, 
      (dataConsistency * 0.4 + trendStrength * 0.3 + seasonalConfidence * 0.3)
    ));
    
    // Generate detailed factors
    const factors = [
      `Средние расходы за последние 6 месяцев: ${avgAmount.toFixed(2)}`,
      `Тренд: ${trend > 0 ? 'рост' : 'снижение'} на ${Math.abs(trend).toFixed(2)}`,
      `Сезонная корректировка: ${(seasonalAdjustment * 100 - 100).toFixed(1)}%`,
      `Инфляционная корректировка: ${(inflationAdjustment * 100 - 100).toFixed(1)}%`,
      `Прогноз на следующий месяц: ${predictedAmount.toFixed(2)}`,
      `Уверенность прогноза: ${Math.round(confidence * 100)}%`,
    ];
    
    return { amount: predictedAmount, confidence, factors };
  }

  private calculateVolatility(amounts: number[]): number {
    if (amounts.length < 2) return 0;
    
    const mean = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    
    // Return coefficient of variation (volatility relative to mean)
    return mean > 0 ? stdDev / mean : 0;
  }

  private analyzeSpendingPattern(transactions: Transaction[]): string {
    if (transactions.length < 3) return 'Недостаточно данных';
    
    // Analyze transaction frequency and amounts
    const amounts = transactions.map(t => Number(t.amount));
    const avgAmount = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;
    const maxAmount = Math.max(...amounts);
    const minAmount = Math.min(...amounts);
    
    // Determine pattern type
    if (maxAmount / avgAmount > 3) {
      return 'Сезонные крупные покупки';
    } else if (minAmount / avgAmount < 0.3) {
      return 'Регулярные мелкие траты';
    } else if (this.calculateVolatility(amounts) < 0.2) {
      return 'Стабильные расходы';
    } else {
      return 'Переменные расходы';
    }
  }

  private getSeasonalFactor(categoryId: string): number {
    const now = new Date();
    const month = now.getMonth();
    
    // Seasonal patterns for different categories
    const seasonalPatterns: { [key: string]: number[] } = {
      'Продукты': [1.1, 1.05, 1.0, 0.95, 0.9, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15],
      'Транспорт': [1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3],
      'Развлечения': [1.3, 1.2, 1.1, 1.0, 0.9, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4],
      'Одежда': [1.4, 1.2, 1.0, 0.8, 0.6, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6],
      'Коммунальные': [1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3],
    };
    
    return seasonalPatterns[categoryId]?.[month] || 1.0;
  }

  private calculateRiskLevel(changePercentage: number, volatility: number): 'low' | 'medium' | 'high' {
    const changeRisk = Math.abs(changePercentage) > 20 ? 2 : Math.abs(changePercentage) > 10 ? 1 : 0;
    const volatilityRisk = volatility > 0.5 ? 2 : volatility > 0.3 ? 1 : 0;
    
    const totalRisk = changeRisk + volatilityRisk;
    
    if (totalRisk >= 3) return 'high';
    if (totalRisk >= 1) return 'medium';
    return 'low';
  }

  private generateInsightRecommendations(changePercentage: number, volatility: number, spendingPattern: string): string[] {
    const recommendations: string[] = [];
    
    // Recommendations based on change percentage
    if (changePercentage > 20) {
      recommendations.push('⚠️ Расходы значительно выросли. Рекомендуем пересмотреть бюджет.');
    } else if (changePercentage > 10) {
      recommendations.push('📈 Расходы умеренно растут. Следите за трендом.');
    } else if (changePercentage < -20) {
      recommendations.push('🎉 Отличная экономия! Продолжайте в том же духе.');
    } else if (changePercentage < -10) {
      recommendations.push('📉 Расходы снижаются. Хорошая работа!');
    }
    
    // Recommendations based on volatility
    if (volatility > 0.5) {
      recommendations.push('📊 Высокая волатильность расходов. Попробуйте планировать бюджет.');
    } else if (volatility < 0.2) {
      recommendations.push('🎯 Стабильные расходы. Отличное планирование!');
    }
    
    // Recommendations based on spending pattern
    if (spendingPattern === 'Сезонные крупные покупки') {
      recommendations.push('📅 Учитывайте сезонность при планировании крупных покупок.');
    } else if (spendingPattern === 'Регулярные мелкие траты') {
      recommendations.push('💡 Мелкие регулярные траты могут накапливаться. Отслеживайте их.');
    }
    
    return recommendations;
  }

  private generateDefaultInsights(): SpendingInsight[] {
    const defaultCategories = [
      { name: 'Продукты', baseAmount: 15000, seasonal: 1.1 },
      { name: 'Транспорт', baseAmount: 8000, seasonal: 0.9 },
      { name: 'Развлечения', baseAmount: 12000, seasonal: 1.2 },
      { name: 'Коммунальные', baseAmount: 6000, seasonal: 1.0 },
      { name: 'Одежда', baseAmount: 5000, seasonal: 1.3 },
    ];
    
    const now = new Date();
    const month = now.getMonth();
    
    return defaultCategories.map(category => {
      const seasonalAdjustment = this.getSeasonalFactor(category.name);
      const currentAmount = Math.round(category.baseAmount * seasonalAdjustment);
      const previousAmount = Math.round(category.baseAmount);
      const change = currentAmount - previousAmount;
      const changePercentage = ((change / previousAmount) * 100);
      
      return {
        category: category.name,
        currentAmount,
        previousAmount,
        change,
        changePercentage,
        trend: this.determineTrend(changePercentage),
        avgAmount: (currentAmount + previousAmount) / 2,
        volatility: 0.3,
        spendingPattern: 'Стабильные расходы',
        seasonalFactor: seasonalAdjustment,
        riskLevel: 'low',
        recommendations: [
          '📊 Прогноз основан на общих данных (нет истории транзакций)',
          '💡 Начните вести учет расходов для более точного анализа',
        ],
      };
    });
  }

  private calculateExponentialTrend(monthlyData: { month: string; amount: number }[]): number {
    if (monthlyData.length < 2) return 0;
    
    // Exponential smoothing for trend calculation
    const alpha = 0.3; // Smoothing factor
    let trend = 0;
    
    for (let i = 1; i < monthlyData.length; i++) {
      const currentChange = monthlyData[i].amount - monthlyData[i - 1].amount;
      trend = alpha * currentChange + (1 - alpha) * trend;
    }
    
    return trend;
  }

  private getSeasonalAdjustment(categoryId: string): number {
    const now = new Date();
    const month = now.getMonth();
    
    // Seasonal patterns for different categories
    const seasonalPatterns: { [key: string]: number[] } = {
      'Продукты': [1.1, 1.05, 1.0, 0.95, 0.9, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15], // Winter months higher
      'Транспорт': [1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3], // Summer months lower
      'Развлечения': [1.3, 1.2, 1.1, 1.0, 0.9, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4], // Holiday seasons higher
      'Одежда': [1.4, 1.2, 1.0, 0.8, 0.6, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6], // Fashion seasons
      'Коммунальные': [1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3], // Heating costs
    };
    
    // Return seasonal adjustment for the category, or 1.0 if no pattern exists
    return seasonalPatterns[categoryId]?.[month] || 1.0;
  }

  private getInflationAdjustment(): number {
    // Simulated inflation rate (in real app, this would come from external API)
    const baseInflation = 0.02; // 2% annual inflation
    const monthlyInflation = Math.pow(1 + baseInflation, 1/12);
    
    // Add some randomness to simulate real inflation variations
    const randomFactor = 0.98 + Math.random() * 0.04; // ±2% variation
    
    return monthlyInflation * randomFactor;
  }

  private calculateDataConsistency(monthlyData: { month: string; amount: number }[]): number {
    if (monthlyData.length < 2) return 0.5;
    
    const amounts = monthlyData.map(d => d.amount);
    const mean = amounts.reduce((sum, val) => sum + val, 0) / amounts.length;
    
    // Calculate coefficient of variation (lower = more consistent)
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = stdDev / mean;
    
    // Convert to consistency score (0-1, higher = more consistent)
    return Math.max(0, Math.min(1, 1 - coefficientOfVariation));
  }

  private calculateTrendStrength(monthlyData: { month: string; amount: number }[]): number {
    if (monthlyData.length < 3) return 0.5;
    
    // Calculate R-squared for trend strength
    const xValues = Array.from({ length: monthlyData.length }, (_, i) => i);
    const yValues = monthlyData.map(d => d.amount);
    
    const n = xValues.length;
    const sumX = xValues.reduce((sum, val) => sum + val, 0);
    const sumY = yValues.reduce((sum, val) => sum + val, 0);
    const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
    const sumX2 = xValues.reduce((sum, val) => sum + val * val, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Calculate R-squared
    const predictedY = xValues.map(x => slope * x + intercept);
    const ssRes = yValues.reduce((sum, y, i) => sum + Math.pow(y - predictedY[i], 2), 0);
    const ssTot = yValues.reduce((sum, y) => sum + Math.pow(y - sumY / n, 2), 0);
    
    const rSquared = 1 - (ssRes / ssTot);
    return Math.max(0, Math.min(1, rSquared));
  }

  private getSeasonalConfidence(): number {
    // Seasonal confidence based on current month
    const now = new Date();
    const month = now.getMonth();
    
    // Higher confidence during stable months, lower during transition months
    const seasonalConfidence = [
      0.8, // January - stable
      0.7, // February - stable
      0.6, // March - transition
      0.7, // April - stable
      0.8, // May - stable
      0.6, // June - transition
      0.7, // July - stable
      0.8, // August - stable
      0.6, // September - transition
      0.7, // October - stable
      0.8, // November - stable
      0.6, // December - transition
    ];
    
    return seasonalConfidence[month];
  }

  private generateDefaultForecasts(): SpendingForecast[] {
    // Generate smart default forecasts when no transaction data exists
    const defaultCategories = [
      { name: 'Продукты', baseAmount: 15000, seasonal: 1.1 },
      { name: 'Транспорт', baseAmount: 8000, seasonal: 0.9 },
      { name: 'Развлечения', baseAmount: 12000, seasonal: 1.2 },
      { name: 'Коммунальные', baseAmount: 6000, seasonal: 1.0 },
      { name: 'Одежда', baseAmount: 5000, seasonal: 1.3 },
    ];
    
    const now = new Date();
    const month = now.getMonth();
    
    return defaultCategories.map(category => {
      const seasonalAdjustment = this.getSeasonalAdjustment(category.name);
      const inflationAdjustment = this.getInflationAdjustment();
      const predictedAmount = category.baseAmount * seasonalAdjustment * inflationAdjustment;
      
      return {
        category: category.name,
        predictedAmount: Math.round(predictedAmount),
        confidence: 0.6, // Lower confidence for default data
        factors: [
          `Базовые расходы: ${category.baseAmount.toLocaleString()}`,
          `Сезонная корректировка: ${((seasonalAdjustment - 1) * 100).toFixed(1)}%`,
          `Инфляционная корректировка: ${((inflationAdjustment - 1) * 100).toFixed(1)}%`,
          `Прогноз на следующий месяц: ${Math.round(predictedAmount).toLocaleString()}`,
          '⚠️ Прогноз основан на общих данных (нет истории транзакций)',
        ],
      };
    });
  }
}

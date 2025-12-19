import { Injectable } from '@nestjs/common';

interface GoogleAudienceInsight {
  audienceSize: number;
  demographics: any;
  interests: any[];
  inMarket: any[];
  avgCPC: number;
  avgCTR: number;
  competitionLevel: string;
}

@Injectable()
export class GoogleConnectorService {
  private readonly apiVersion = 'v14';

  async getAudienceInsights(
    customerId: string,
    targetingCriteria: any,
  ): Promise<GoogleAudienceInsight> {
    const estimatedReach = await this.estimateReach(customerId, targetingCriteria);
    const demographics = await this.getDemographics(customerId, targetingCriteria);
    const interests = await this.getAffinityAudiences(customerId);
    const inMarket = await this.getInMarketAudiences(customerId);

    return {
      audienceSize: estimatedReach,
      demographics,
      interests,
      inMarket,
      avgCPC: this.calculateAvgCPC(targetingCriteria),
      avgCTR: this.calculateAvgCTR(targetingCriteria),
      competitionLevel: this.getCompetitionLevel(targetingCriteria),
    };
  }

  private async estimateReach(
    customerId: string,
    targetingCriteria: any,
  ): Promise<number> {
    return Math.floor(Math.random() * 8000000) + 500000;
  }

  private async getDemographics(
    customerId: string,
    targetingCriteria: any,
  ): Promise<any> {
    return {
      ageRanges: [
        { range: '18-24', percentage: 12, reach: 150000, impressionShare: 10 },
        { range: '25-34', percentage: 28, reach: 350000, impressionShare: 30 },
        { range: '35-44', percentage: 26, reach: 325000, impressionShare: 28 },
        { range: '45-54', percentage: 20, reach: 250000, impressionShare: 20 },
        { range: '55-64', percentage: 10, reach: 125000, impressionShare: 8 },
        { range: '65+', percentage: 4, reach: 50000, impressionShare: 4 },
      ],
      genders: [
        { gender: 'Female', percentage: 48, reach: 600000 },
        { gender: 'Male', percentage: 50, reach: 625000 },
        { gender: 'Unknown', percentage: 2, reach: 25000 },
      ],
      householdIncome: [
        { bracket: 'Top 10%', percentage: 15, reach: 187500 },
        { bracket: 'Top 11-20%', percentage: 18, reach: 225000 },
        { bracket: 'Top 21-30%', percentage: 20, reach: 250000 },
        { bracket: 'Lower 50%', percentage: 47, reach: 587500 },
      ],
    };
  }

  private async getAffinityAudiences(customerId: string): Promise<any[]> {
    return [
      { id: '1', name: 'Technophiles', reach: 520000, affinity: 9.2 },
      { id: '2', name: 'Shopping Enthusiasts', reach: 480000, affinity: 8.5 },
      { id: '3', name: 'Sports Fans', reach: 390000, affinity: 8.0 },
      { id: '4', name: 'Luxury Travelers', reach: 210000, affinity: 9.5 },
    ];
  }

  private async getInMarketAudiences(customerId: string): Promise<any[]> {
    return [
      { id: '1', name: 'New Car Shoppers', reach: 280000, intentScore: 85 },
      { id: '2', name: 'Home Improvement', reach: 320000, intentScore: 78 },
      { id: '3', name: 'Travel Planning', reach: 410000, intentScore: 72 },
    ];
  }

  private calculateAvgCPC(targetingCriteria: any): number {
    return parseFloat((Math.random() * 1.5 + 0.80).toFixed(2));
  }

  private calculateAvgCTR(targetingCriteria: any): number {
    return parseFloat((Math.random() * 1.5 + 2.0).toFixed(2));
  }

  private getCompetitionLevel(targetingCriteria: any): string {
    const rand = Math.random();
    if (rand > 0.6) return 'HIGH';
    if (rand > 0.3) return 'MEDIUM';
    return 'LOW';
  }

  async getKeywordInsights(customerId: string, keywords: string[]): Promise<any[]> {
    return keywords.map((keyword) => ({
      keyword,
      searchVolume: Math.floor(Math.random() * 50000) + 1000,
      competition: ['LOW', 'MEDIUM', 'HIGH'][Math.floor(Math.random() * 3)],
      suggestedBid: parseFloat((Math.random() * 3 + 0.5).toFixed(2)),
      ctr: parseFloat((Math.random() * 2 + 1.5).toFixed(2)),
    }));
  }
}

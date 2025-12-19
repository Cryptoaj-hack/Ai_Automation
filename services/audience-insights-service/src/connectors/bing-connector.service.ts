import { Injectable } from '@nestjs/common';

interface BingAudienceInsight {
  audienceSize: number;
  demographics: any;
  interests: any[];
  avgCPC: number;
  avgCTR: number;
  competitionIndex: number;
}

@Injectable()
export class BingConnectorService {
  async getAudienceInsights(
    accountId: string,
    targetingOptions: any,
  ): Promise<BingAudienceInsight> {
    const estimatedReach = await this.estimateReach(accountId, targetingOptions);
    const demographics = await this.getDemographics(accountId, targetingOptions);

    return {
      audienceSize: estimatedReach,
      demographics,
      interests: await this.getAudienceInterests(accountId),
      avgCPC: this.calculateAvgCPC(targetingOptions),
      avgCTR: this.calculateAvgCTR(targetingOptions),
      competitionIndex: this.getCompetitionIndex(targetingOptions),
    };
  }

  private async estimateReach(
    accountId: string,
    targetingOptions: any,
  ): Promise<number> {
    return Math.floor(Math.random() * 3000000) + 200000;
  }

  private async getDemographics(
    accountId: string,
    targetingOptions: any,
  ): Promise<any> {
    return {
      ageRanges: [
        { range: '18-24', percentage: 10, reach: 120000 },
        { range: '25-34', percentage: 25, reach: 300000 },
        { range: '35-44', percentage: 28, reach: 336000 },
        { range: '45-54', percentage: 22, reach: 264000 },
        { range: '55-64', percentage: 12, reach: 144000 },
        { range: '65+', percentage: 3, reach: 36000 },
      ],
      genders: [
        { gender: 'Female', percentage: 45, reach: 540000 },
        { gender: 'Male', percentage: 55, reach: 660000 },
      ],
      devices: [
        { device: 'Desktop', percentage: 55, reach: 660000 },
        { device: 'Mobile', percentage: 40, reach: 480000 },
        { device: 'Tablet', percentage: 5, reach: 60000 },
      ],
    };
  }

  private async getAudienceInterests(accountId: string): Promise<any[]> {
    return [
      { id: '1', name: 'Business & Industry', reach: 380000, affinity: 7.8 },
      { id: '2', name: 'Technology & Computing', reach: 420000, affinity: 8.2 },
      { id: '3', name: 'Shopping', reach: 350000, affinity: 7.5 },
      { id: '4', name: 'News & Media', reach: 310000, affinity: 7.0 },
    ];
  }

  private calculateAvgCPC(targetingOptions: any): number {
    return parseFloat((Math.random() * 0.8 + 0.55).toFixed(2));
  }

  private calculateAvgCTR(targetingOptions: any): number {
    return parseFloat((Math.random() * 1.0 + 1.3).toFixed(2));
  }

  private getCompetitionIndex(targetingOptions: any): number {
    return Math.floor(Math.random() * 40) + 30;
  }
}

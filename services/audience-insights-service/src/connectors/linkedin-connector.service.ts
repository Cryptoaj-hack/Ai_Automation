import { Injectable } from '@nestjs/common';

interface LinkedInAudienceInsight {
  audienceSize: number;
  demographics: any;
  jobTitles: any[];
  industries: any[];
  companies: any[];
  avgCPC: number;
  avgCTR: number;
  engagementRate: number;
}

@Injectable()
export class LinkedInConnectorService {
  async getAudienceInsights(
    accountId: string,
    facets: any,
  ): Promise<LinkedInAudienceInsight> {
    const estimatedReach = await this.estimateReach(accountId, facets);
    const demographics = await this.getDemographics(accountId, facets);

    return {
      audienceSize: estimatedReach,
      demographics,
      jobTitles: await this.getTopJobTitles(accountId),
      industries: await this.getTopIndustries(accountId),
      companies: await this.getTopCompanies(accountId),
      avgCPC: this.calculateAvgCPC(facets),
      avgCTR: this.calculateAvgCTR(facets),
      engagementRate: this.calculateEngagementRate(facets),
    };
  }

  private async estimateReach(accountId: string, facets: any): Promise<number> {
    return Math.floor(Math.random() * 2000000) + 100000;
  }

  private async getDemographics(accountId: string, facets: any): Promise<any> {
    return {
      seniorityLevels: [
        { level: 'Entry', percentage: 20, reach: 240000 },
        { level: 'Mid', percentage: 35, reach: 420000 },
        { level: 'Senior', percentage: 30, reach: 360000 },
        { level: 'Manager', percentage: 10, reach: 120000 },
        { level: 'Director', percentage: 3, reach: 36000 },
        { level: 'VP', percentage: 1.5, reach: 18000 },
        { level: 'C-Level', percentage: 0.5, reach: 6000 },
      ],
      jobFunctions: [
        { function: 'Engineering', percentage: 25, reach: 300000 },
        { function: 'Sales', percentage: 20, reach: 240000 },
        { function: 'Marketing', percentage: 18, reach: 216000 },
        { function: 'Operations', percentage: 15, reach: 180000 },
        { function: 'Finance', percentage: 12, reach: 144000 },
        { function: 'HR', percentage: 10, reach: 120000 },
      ],
    };
  }

  private async getTopJobTitles(accountId: string): Promise<any[]> {
    return [
      { title: 'Software Engineer', reach: 180000, engagement: 3.2 },
      { title: 'Marketing Manager', reach: 95000, engagement: 4.1 },
      { title: 'Sales Director', reach: 72000, engagement: 3.8 },
      { title: 'Product Manager', reach: 68000, engagement: 4.5 },
      { title: 'Data Analyst', reach: 85000, engagement: 3.5 },
    ];
  }

  private async getTopIndustries(accountId: string): Promise<any[]> {
    return [
      { industry: 'Technology', reach: 420000, affinity: 9.0 },
      { industry: 'Financial Services', reach: 310000, affinity: 8.2 },
      { industry: 'Healthcare', reach: 280000, affinity: 7.8 },
      { industry: 'Retail', reach: 250000, affinity: 7.5 },
      { industry: 'Manufacturing', reach: 190000, affinity: 7.0 },
    ];
  }

  private async getTopCompanies(accountId: string): Promise<any[]> {
    return [
      { company: 'Enterprise Companies (10K+ employees)', reach: 280000 },
      { company: 'Large Companies (1K-10K employees)', reach: 420000 },
      { company: 'Medium Companies (200-1K employees)', reach: 350000 },
      { company: 'Small Companies (50-200 employees)', reach: 280000 },
      { company: 'Startups (<50 employees)', reach: 120000 },
    ];
  }

  private calculateAvgCPC(facets: any): number {
    return parseFloat((Math.random() * 3.0 + 3.5).toFixed(2));
  }

  private calculateAvgCTR(facets: any): number {
    return parseFloat((Math.random() * 0.5 + 0.8).toFixed(2));
  }

  private calculateEngagementRate(facets: any): number {
    return parseFloat((Math.random() * 2.0 + 2.5).toFixed(2));
  }
}

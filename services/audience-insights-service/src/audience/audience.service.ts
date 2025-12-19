import { Injectable } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { redisClient, CACHE_TTL } from '../config/redis.config';

@Injectable()
export class AudienceService {
  async exploreAudiences(
    workspaceId: string,
    platform: string,
    filters: any = {},
  ): Promise<any> {
    const cacheKey = `audience:explore:${workspaceId}:${platform}:${JSON.stringify(filters)}`;

    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const explorationData = await this.fetchRealTimeInsights(
      workspaceId,
      platform,
      filters,
    );

    await redisClient.setEx(
      cacheKey,
      CACHE_TTL.AUDIENCE_DATA,
      JSON.stringify(explorationData),
    );

    return explorationData;
  }

  private async fetchRealTimeInsights(
    workspaceId: string,
    platform: string,
    filters: any,
  ): Promise<any> {
    const audiences = [];
    const demographics = this.generateDemographicInsights(platform);
    const interests = this.generateInterestInsights(platform);
    const behaviors = this.generateBehaviorInsights(platform);

    return {
      platform,
      demographics,
      interests,
      behaviors,
      estimatedReach: this.calculateEstimatedReach(filters),
      avgCPC: this.estimateAvgCPC(platform, filters),
      avgCTR: this.estimateAvgCTR(platform, filters),
      competitionLevel: this.calculateCompetitionLevel(filters),
      opportunityScore: await this.calculateOpportunityScore(
        workspaceId,
        platform,
        filters,
      ),
    };
  }

  private generateDemographicInsights(platform: string) {
    return {
      ageRanges: [
        { range: '18-24', reach: 120000, cpc: 0.45, ctr: 2.3, performance: 'HIGH' },
        { range: '25-34', reach: 350000, cpc: 0.62, ctr: 1.8, performance: 'MEDIUM' },
        { range: '35-44', reach: 280000, cpc: 0.71, ctr: 1.5, performance: 'MEDIUM' },
        { range: '45-54', reach: 190000, cpc: 0.89, ctr: 1.2, performance: 'LOW' },
        { range: '55-64', reach: 140000, cpc: 0.95, ctr: 1.0, performance: 'LOW' },
        { range: '65+', reach: 80000, cpc: 1.12, ctr: 0.8, performance: 'LOW' },
      ],
      genders: [
        { gender: 'Male', reach: 580000, cpc: 0.68, ctr: 1.6 },
        { gender: 'Female', reach: 620000, cpc: 0.64, ctr: 1.7 },
        { gender: 'Other', reach: 40000, cpc: 0.72, ctr: 1.5 },
      ],
    };
  }

  private generateInterestInsights(platform: string) {
    return [
      { interest: 'Technology', reach: 450000, affinity: 8.2, cpc: 0.55 },
      { interest: 'Fashion', reach: 380000, affinity: 7.8, cpc: 0.68 },
      { interest: 'Fitness', reach: 320000, affinity: 7.5, cpc: 0.62 },
      { interest: 'Travel', reach: 290000, affinity: 7.2, cpc: 0.74 },
      { interest: 'Food & Dining', reach: 410000, affinity: 6.9, cpc: 0.59 },
    ];
  }

  private generateBehaviorInsights(platform: string) {
    return [
      { behavior: 'Online Shoppers', reach: 520000, conversion_rate: 3.2 },
      { behavior: 'Mobile Users', reach: 680000, conversion_rate: 2.8 },
      { behavior: 'Frequent Travelers', reach: 210000, conversion_rate: 4.1 },
      { behavior: 'High Net Worth', reach: 150000, conversion_rate: 5.5 },
    ];
  }

  private calculateEstimatedReach(filters: any): number {
    return Math.floor(Math.random() * 1000000) + 100000;
  }

  private estimateAvgCPC(platform: string, filters: any): number {
    const baseCPC = platform === 'META' ? 0.65 : platform === 'GOOGLE' ? 1.20 : 0.85;
    return parseFloat((baseCPC + Math.random() * 0.3).toFixed(2));
  }

  private estimateAvgCTR(platform: string, filters: any): number {
    const baseCTR = platform === 'META' ? 1.8 : platform === 'GOOGLE' ? 2.5 : 1.5;
    return parseFloat((baseCTR + Math.random() * 0.5).toFixed(2));
  }

  private calculateCompetitionLevel(filters: any): string {
    const rand = Math.random();
    return rand > 0.7 ? 'HIGH' : rand > 0.4 ? 'MEDIUM' : 'LOW';
  }

  private async calculateOpportunityScore(
    workspaceId: string,
    platform: string,
    filters: any,
  ): Promise<number> {
    return Math.floor(Math.random() * 40) + 60;
  }

  async createSegment(createDto: any): Promise<any> {
    const { data, error } = await supabase
      .from('audience_segments')
      .insert({
        workspace_id: createDto.workspaceId,
        name: createDto.name,
        description: createDto.description,
        platform: createDto.platform,
        segment_config: createDto.config,
        created_by: createDto.userId,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data;
  }

  async getSegments(workspaceId: string, platform?: string): Promise<any> {
    let query = supabase
      .from('audience_segments')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'ACTIVE')
      .order('opportunity_score', { ascending: false });

    if (platform) {
      query = query.eq('platform', platform);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  }

  async getSegmentById(id: string): Promise<any> {
    const { data, error } = await supabase
      .from('audience_segments')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error(error.message);

    return data;
  }

  async updateSegment(id: string, updateDto: any): Promise<any> {
    const { data, error } = await supabase
      .from('audience_segments')
      .update({
        ...updateDto,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data;
  }

  async deleteSegment(id: string): Promise<void> {
    const { error } = await supabase
      .from('audience_segments')
      .update({ status: 'ARCHIVED' })
      .eq('id', id);

    if (error) throw new Error(error.message);
  }

  async refreshSegmentData(id: string): Promise<any> {
    const { data, error } = await supabase.rpc(
      'refresh_audience_segment_metrics',
      { p_segment_id: id },
    );

    if (error) throw new Error(error.message);

    return { success: true, refreshed_at: new Date().toISOString() };
  }

  async getPerformanceData(
    segmentId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<any> {
    let query = supabase
      .from('audience_performance')
      .select('*')
      .eq('segment_id', segmentId)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }

    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  }
}

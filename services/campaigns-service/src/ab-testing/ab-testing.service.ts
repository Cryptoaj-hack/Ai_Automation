import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

interface CreateABTestDto {
  campaign_id: string;
  test_name: string;
  test_type: 'COPY' | 'CREATIVE' | 'AUDIENCE' | 'COMBINED';
  selection_criteria: 'CTR' | 'ROAS' | 'CPC' | 'CONVERSIONS';
  variants: Array<{
    variant_name: string;
    is_control: boolean;
    budget_split: number;
    config: any;
  }>;
}

@Injectable()
export class ABTestingService {
  async createTest(workspaceId: string, userId: string, dto: CreateABTestDto) {
    const totalSplit = dto.variants.reduce((sum, v) => sum + v.budget_split, 0);
    if (Math.abs(totalSplit - 100) > 0.01) {
      throw new BadRequestException('Budget split must total 100%');
    }

    const controlCount = dto.variants.filter(v => v.is_control).length;
    if (controlCount !== 1) {
      throw new BadRequestException('Exactly one variant must be marked as control');
    }

    const { data: test, error } = await supabase
      .from('ab_tests')
      .insert({
        workspace_id: workspaceId,
        campaign_id: dto.campaign_id,
        test_name: dto.test_name,
        test_type: dto.test_type,
        selection_criteria: dto.selection_criteria,
        created_by: userId,
        status: 'ACTIVE'
      })
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to create A/B test');
    }

    const variantInserts = dto.variants.map(v => ({
      ab_test_id: test.id,
      variant_name: v.variant_name,
      is_control: v.is_control,
      budget_split: v.budget_split,
      config: v.config,
      status: 'ACTIVE'
    }));

    const { data: variants, error: variantError } = await supabase
      .from('ab_test_variants')
      .insert(variantInserts)
      .select();

    if (variantError) {
      await supabase.from('ab_tests').delete().eq('id', test.id);
      throw new BadRequestException('Failed to create variants');
    }

    return { test, variants };
  }

  async getTest(testId: string) {
    const { data: test, error } = await supabase
      .from('ab_tests')
      .select('*, ab_test_variants(*)')
      .eq('id', testId)
      .single();

    if (error || !test) {
      throw new NotFoundException('A/B test not found');
    }

    return test;
  }

  async getTestsByCampaign(campaignId: string) {
    const { data: tests, error } = await supabase
      .from('ab_tests')
      .select('*, ab_test_variants(*)')
      .eq('campaign_id', campaignId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new BadRequestException('Failed to fetch tests');
    }

    return tests;
  }

  async getTestsByWorkspace(workspaceId: string) {
    const { data: tests, error } = await supabase
      .from('ab_tests')
      .select('*, campaigns(name), ab_test_variants(*)')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new BadRequestException('Failed to fetch tests');
    }

    return tests;
  }

  async updateMetrics(variantId: string, date: string, metrics: any) {
    const ctr = metrics.impressions > 0 ? (metrics.clicks / metrics.impressions) * 100 : 0;
    const cpc = metrics.clicks > 0 ? metrics.spend / metrics.clicks : 0;
    const roas = metrics.spend > 0 ? metrics.revenue / metrics.spend : 0;

    const { data, error } = await supabase
      .from('ab_test_metrics')
      .upsert({
        variant_id: variantId,
        date,
        impressions: metrics.impressions || 0,
        clicks: metrics.clicks || 0,
        conversions: metrics.conversions || 0,
        spend: metrics.spend || 0,
        revenue: metrics.revenue || 0,
        ctr,
        cpc,
        roas
      }, {
        onConflict: 'variant_id,date'
      })
      .select()
      .single();

    if (error) {
      throw new BadRequestException('Failed to update metrics');
    }

    return data;
  }

  async getVariantMetrics(variantId: string, dateFrom?: string, dateTo?: string) {
    let query = supabase
      .from('ab_test_metrics')
      .select('*')
      .eq('variant_id', variantId)
      .order('date', { ascending: true });

    if (dateFrom) {
      query = query.gte('date', dateFrom);
    }
    if (dateTo) {
      query = query.lte('date', dateTo);
    }

    const { data, error } = await query;

    if (error) {
      throw new BadRequestException('Failed to fetch metrics');
    }

    return data;
  }

  async getTestPerformance(testId: string) {
    const { data: test } = await supabase
      .from('ab_tests')
      .select('*, ab_test_variants(*)')
      .eq('id', testId)
      .single();

    if (!test) {
      throw new NotFoundException('Test not found');
    }

    const variantPerformance = await Promise.all(
      test.ab_test_variants.map(async (variant) => {
        const { data: metrics } = await supabase
          .from('ab_test_metrics')
          .select('*')
          .eq('variant_id', variant.id);

        const totals = metrics?.reduce((acc, m) => ({
          impressions: acc.impressions + Number(m.impressions),
          clicks: acc.clicks + Number(m.clicks),
          conversions: acc.conversions + Number(m.conversions),
          spend: acc.spend + Number(m.spend),
          revenue: acc.revenue + Number(m.revenue)
        }), {
          impressions: 0,
          clicks: 0,
          conversions: 0,
          spend: 0,
          revenue: 0
        }) || {
          impressions: 0,
          clicks: 0,
          conversions: 0,
          spend: 0,
          revenue: 0
        };

        const ctr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
        const cpc = totals.clicks > 0 ? totals.spend / totals.clicks : 0;
        const roas = totals.spend > 0 ? totals.revenue / totals.spend : 0;

        return {
          ...variant,
          metrics: totals,
          ctr,
          cpc,
          roas
        };
      })
    );

    return {
      test,
      variants: variantPerformance
    };
  }

  async evaluateWinner(testId: string) {
    const performance = await this.getTestPerformance(testId);
    const { test, variants } = performance;

    if (test.status !== 'ACTIVE') {
      throw new BadRequestException('Test is not active');
    }

    const minImpressions = 1000;
    const allVariantsReady = variants.every(v => v.metrics.impressions >= minImpressions);

    if (!allVariantsReady) {
      return {
        ready: false,
        message: 'Not enough data to determine winner',
        min_impressions: minImpressions
      };
    }

    let winner;
    switch (test.selection_criteria) {
      case 'CTR':
        winner = variants.reduce((best, current) =>
          current.ctr > best.ctr ? current : best
        );
        break;
      case 'ROAS':
        winner = variants.reduce((best, current) =>
          current.roas > best.roas ? current : best
        );
        break;
      case 'CPC':
        winner = variants.reduce((best, current) =>
          current.cpc < best.cpc ? current : best
        );
        break;
      case 'CONVERSIONS':
        winner = variants.reduce((best, current) =>
          current.metrics.conversions > best.metrics.conversions ? current : best
        );
        break;
      default:
        winner = variants[0];
    }

    const confidenceLevel = this.calculateConfidence(winner, variants);

    if (confidenceLevel < 0.95) {
      return {
        ready: false,
        message: 'Confidence level too low',
        confidence: confidenceLevel,
        leading_variant: winner.variant_name
      };
    }

    await this.declareWinner(testId, winner.id, confidenceLevel);

    return {
      ready: true,
      winner: winner.variant_name,
      confidence: confidenceLevel,
      metrics: winner.metrics
    };
  }

  private calculateConfidence(winner: any, allVariants: any[]): number {
    const winnerMetric = this.getMetricValue(winner, winner);
    const otherVariants = allVariants.filter(v => v.id !== winner.id);

    if (otherVariants.length === 0) return 1.0;

    const avgOther = otherVariants.reduce((sum, v) =>
      sum + this.getMetricValue(v, winner), 0
    ) / otherVariants.length;

    if (avgOther === 0) return 1.0;

    const improvement = (winnerMetric - avgOther) / avgOther;
    const sampleSize = winner.metrics.impressions;

    const confidence = Math.min(0.99, 0.5 + (improvement * Math.sqrt(sampleSize) / 100));

    return Math.max(0, confidence);
  }

  private getMetricValue(variant: any, test: any): number {
    switch (test.selection_criteria) {
      case 'CTR': return variant.ctr;
      case 'ROAS': return variant.roas;
      case 'CPC': return variant.cpc;
      case 'CONVERSIONS': return variant.metrics.conversions;
      default: return variant.ctr;
    }
  }

  async declareWinner(testId: string, winnerVariantId: string, confidence: number) {
    await supabase
      .from('ab_tests')
      .update({
        winner_variant_id: winnerVariantId,
        confidence_level: confidence,
        status: 'COMPLETED',
        end_date: new Date().toISOString()
      })
      .eq('id', testId);

    const { data: variants } = await supabase
      .from('ab_test_variants')
      .select('id')
      .eq('ab_test_id', testId);

    for (const variant of variants || []) {
      const status = variant.id === winnerVariantId ? 'WINNER' : 'LOSER';
      await supabase
        .from('ab_test_variants')
        .update({ status })
        .eq('id', variant.id);

      if (status === 'LOSER') {
        await this.pauseVariant(variant.id);
      }
    }

    return { success: true };
  }

  async pauseVariant(variantId: string) {
    await supabase
      .from('ab_test_variants')
      .update({ status: 'PAUSED' })
      .eq('id', variantId);

    return { success: true };
  }

  async pauseTest(testId: string) {
    await supabase
      .from('ab_tests')
      .update({ status: 'PAUSED' })
      .eq('id', testId);

    return { success: true };
  }

  async resumeTest(testId: string) {
    await supabase
      .from('ab_tests')
      .update({ status: 'ACTIVE' })
      .eq('id', testId);

    return { success: true };
  }
}

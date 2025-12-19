import { Injectable } from '@nestjs/common';
import { supabase } from '../config/supabase.config';

@Injectable()
export class OpportunityScoringService {
  async calculateScore(
    workspaceId: string,
    platform: string,
    audienceConfig: any,
  ): Promise<any> {
    const reachScore = this.calculateReachPotential(audienceConfig);
    const costScore = this.calculateCostEfficiency(platform, audienceConfig);
    const competitionScore = this.calculateCompetitionLevel(audienceConfig);
    const conversionScore = this.calculateConversionLikelihood(audienceConfig);
    const growthScore = this.calculateGrowthPotential(audienceConfig);

    const totalScore = Math.round(
      reachScore * 0.2 +
      costScore * 0.25 +
      competitionScore * 0.15 +
      conversionScore * 0.25 +
      growthScore * 0.15,
    );

    const reasoning = this.generateReasoning({
      reachScore,
      costScore,
      competitionScore,
      conversionScore,
      growthScore,
      totalScore,
    });

    const { data, error } = await supabase
      .from('audience_opportunity_scores')
      .insert({
        workspace_id: workspaceId,
        platform,
        audience_config: audienceConfig,
        opportunity_score: totalScore,
        score_components: {
          reach_potential: reachScore,
          cost_efficiency: costScore,
          competition_level: competitionScore,
          conversion_likelihood: conversionScore,
          growth_potential: growthScore,
        },
        reasoning,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      ...data,
      breakdown: {
        reach_potential: reachScore,
        cost_efficiency: costScore,
        competition_level: competitionScore,
        conversion_likelihood: conversionScore,
        growth_potential: growthScore,
      },
    };
  }

  private calculateReachPotential(config: any): number {
    const estimatedReach = config.estimatedReach || 100000;
    if (estimatedReach > 1000000) return 95;
    if (estimatedReach > 500000) return 80;
    if (estimatedReach > 100000) return 65;
    return 45;
  }

  private calculateCostEfficiency(platform: string, config: any): number {
    const avgCPC = config.avgCPC || 1.0;
    const platformBenchmark = platform === 'META' ? 0.65 : platform === 'GOOGLE' ? 1.20 : 0.85;

    if (avgCPC < platformBenchmark * 0.7) return 95;
    if (avgCPC < platformBenchmark * 0.9) return 80;
    if (avgCPC < platformBenchmark * 1.1) return 65;
    if (avgCPC < platformBenchmark * 1.3) return 50;
    return 35;
  }

  private calculateCompetitionLevel(config: any): number {
    const competition = config.competitionLevel || 'MEDIUM';
    if (competition === 'LOW') return 90;
    if (competition === 'MEDIUM') return 60;
    return 30;
  }

  private calculateConversionLikelihood(config: any): number {
    const conversionRate = config.estimatedConversionRate || 2.0;
    if (conversionRate > 5.0) return 95;
    if (conversionRate > 3.0) return 80;
    if (conversionRate > 2.0) return 65;
    return 45;
  }

  private calculateGrowthPotential(config: any): number {
    const trendDirection = config.trendDirection || 'STABLE';
    if (trendDirection === 'RISING') return 85;
    if (trendDirection === 'STABLE') return 60;
    return 35;
  }

  private generateReasoning(scores: any): string {
    const reasons = [];

    if (scores.reachScore > 80) {
      reasons.push('Large addressable audience');
    }

    if (scores.costScore > 80) {
      reasons.push('Below-average CPC indicates cost efficiency');
    }

    if (scores.competitionScore > 70) {
      reasons.push('Low competition environment');
    }

    if (scores.conversionScore > 75) {
      reasons.push('High conversion likelihood based on similar audiences');
    }

    if (scores.growthScore > 75) {
      reasons.push('Growing trend in this audience segment');
    }

    if (scores.totalScore > 80) {
      return `High-opportunity audience. ${reasons.join('. ')}.`;
    } else if (scores.totalScore > 60) {
      return `Moderate-opportunity audience. ${reasons.join('. ')}.`;
    } else {
      return `Lower-opportunity audience. Consider refining targeting or testing smaller budgets first.`;
    }
  }

  async getOpportunities(
    workspaceId: string,
    platform?: string,
    minScore: number = 60,
  ): Promise<any> {
    let query = supabase
      .from('audience_opportunity_scores')
      .select('*')
      .eq('workspace_id', workspaceId)
      .gte('opportunity_score', minScore)
      .order('opportunity_score', { ascending: false })
      .limit(20);

    if (platform) {
      query = query.eq('platform', platform);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  }
}

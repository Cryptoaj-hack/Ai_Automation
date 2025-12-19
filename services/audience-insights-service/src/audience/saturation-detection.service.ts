import { Injectable } from '@nestjs/common';
import { supabase } from '../config/supabase.config';

@Injectable()
export class SaturationDetectionService {
  async analyzeSaturation(segmentId: string): Promise<any> {
    const performanceData = await this.getRecentPerformance(segmentId);

    if (!performanceData || performanceData.length === 0) {
      return {
        saturation_level: 'UNKNOWN',
        saturation_indicator: 0,
        recommended_action: 'GATHER_DATA',
        message: 'Insufficient data for saturation analysis',
      };
    }

    const avgFrequency = this.calculateAvgFrequency(performanceData);
    const ctrTrend = this.calculateCTRTrend(performanceData);
    const cpcTrend = this.calculateCPCTrend(performanceData);
    const reachPercentage = this.calculateReachPercentage(performanceData);

    const saturationIndicator = this.calculateSaturationIndicator({
      avgFrequency,
      ctrTrend,
      cpcTrend,
      reachPercentage,
    });

    const recommendedAction = this.determineRecommendedAction(saturationIndicator);
    const saturationLevel = this.determineSaturationLevel(saturationIndicator);

    const { data, error } = await supabase
      .from('audience_saturation_tracking')
      .insert({
        segment_id: segmentId,
        workspace_id: performanceData[0].workspace_id,
        date: new Date().toISOString().split('T')[0],
        frequency: avgFrequency,
        reach_percentage: reachPercentage,
        ctr_decline_rate: ctrTrend,
        cpc_increase_rate: cpcTrend,
        saturation_indicator: saturationIndicator,
        recommended_action: recommendedAction,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      ...data,
      saturation_level: saturationLevel,
      analysis: {
        frequency: avgFrequency,
        ctr_trend: ctrTrend,
        cpc_trend: cpcTrend,
        reach_percentage: reachPercentage,
      },
      insights: this.generateInsights({
        saturationIndicator,
        avgFrequency,
        ctrTrend,
        cpcTrend,
      }),
    };
  }

  private async getRecentPerformance(segmentId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('audience_performance')
      .select('*')
      .eq('segment_id', segmentId)
      .gte('date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
      .order('date', { ascending: false });

    if (error) throw new Error(error.message);

    return data || [];
  }

  private calculateAvgFrequency(data: any[]): number {
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, d) => acc + (d.frequency || 0), 0);
    return parseFloat((sum / data.length).toFixed(2));
  }

  private calculateCTRTrend(data: any[]): number {
    if (data.length < 2) return 0;

    const recent = data.slice(0, 7);
    const older = data.slice(7, 14);

    const recentAvg = recent.reduce((acc, d) => acc + (d.ctr || 0), 0) / recent.length;
    const olderAvg = older.reduce((acc, d) => acc + (d.ctr || 0), 0) / older.length;

    if (olderAvg === 0) return 0;

    return parseFloat((((recentAvg - olderAvg) / olderAvg) * 100).toFixed(2));
  }

  private calculateCPCTrend(data: any[]): number {
    if (data.length < 2) return 0;

    const recent = data.slice(0, 7);
    const older = data.slice(7, 14);

    const recentAvg = recent.reduce((acc, d) => acc + (d.cpc || 0), 0) / recent.length;
    const olderAvg = older.reduce((acc, d) => acc + (d.cpc || 0), 0) / older.length;

    if (olderAvg === 0) return 0;

    return parseFloat((((recentAvg - olderAvg) / olderAvg) * 100).toFixed(2));
  }

  private calculateReachPercentage(data: any[]): number {
    if (data.length === 0) return 0;
    const totalReach = data.reduce((acc, d) => acc + (d.reach || 0), 0);
    return parseFloat(Math.min(100, (totalReach / 1000000) * 100).toFixed(2));
  }

  private calculateSaturationIndicator(factors: any): number {
    let score = 0;

    if (factors.avgFrequency > 5) score += 30;
    else if (factors.avgFrequency > 3) score += 20;
    else if (factors.avgFrequency > 2) score += 10;

    if (factors.ctrTrend < -20) score += 30;
    else if (factors.ctrTrend < -10) score += 20;
    else if (factors.ctrTrend < 0) score += 10;

    if (factors.cpcTrend > 30) score += 25;
    else if (factors.cpcTrend > 15) score += 15;
    else if (factors.cpcTrend > 5) score += 8;

    if (factors.reachPercentage > 80) score += 15;
    else if (factors.reachPercentage > 60) score += 10;
    else if (factors.reachPercentage > 40) score += 5;

    return Math.min(100, score);
  }

  private determineSaturationLevel(indicator: number): string {
    if (indicator >= 75) return 'SATURATED';
    if (indicator >= 50) return 'HIGH';
    if (indicator >= 25) return 'MEDIUM';
    return 'LOW';
  }

  private determineRecommendedAction(indicator: number): string {
    if (indicator >= 75) return 'PAUSE_SEGMENT';
    if (indicator >= 60) return 'EXPAND_AUDIENCE';
    if (indicator >= 40) return 'REFRESH_CREATIVE';
    if (indicator >= 25) return 'REDUCE_FREQUENCY';
    return 'CONTINUE';
  }

  private generateInsights(data: any): string[] {
    const insights = [];

    if (data.avgFrequency > 4) {
      insights.push(`High frequency (${data.avgFrequency}x) may be causing ad fatigue`);
    }

    if (data.ctrTrend < -15) {
      insights.push(`CTR declining ${Math.abs(data.ctrTrend)}% - audience showing fatigue`);
    }

    if (data.cpcTrend > 20) {
      insights.push(`CPC increasing ${data.cpcTrend}% - competition or saturation rising`);
    }

    if (data.saturationIndicator > 70) {
      insights.push('Strong saturation signals - immediate action recommended');
    } else if (data.saturationIndicator > 40) {
      insights.push('Moderate saturation detected - monitor closely');
    } else {
      insights.push('Audience performing well - continue current strategy');
    }

    return insights;
  }
}

import { Injectable } from '@nestjs/common';
import { supabase } from '../config/supabase.config';

@Injectable()
export class TrendsService {
  async getTrends(
    workspaceId: string,
    platform?: string,
    trendType?: string,
  ): Promise<any> {
    let query = supabase
      .from('audience_trends')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('date', { ascending: false })
      .limit(100);

    if (platform) {
      query = query.eq('platform', platform);
    }

    if (trendType) {
      query = query.eq('trend_type', trendType);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  }

  async generateHeatmap(
    workspaceId: string,
    platform: string,
    type: string,
  ): Promise<any> {
    const cacheKey = `heatmap:${workspaceId}:${platform}:${type}`;

    const heatmapData = {
      dimensions: { x: 'age', y: 'gender' },
      dataPoints: this.generateMockHeatmapData(),
    };

    return heatmapData;
  }

  private generateMockHeatmapData(): any[] {
    const ageRanges = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'];
    const genders = ['Male', 'Female', 'Other'];
    const dataPoints = [];

    for (const age of ageRanges) {
      for (const gender of genders) {
        dataPoints.push({
          x: age,
          y: gender,
          value: Math.floor(Math.random() * 100),
          cpc: (Math.random() * 2 + 0.3).toFixed(2),
          ctr: (Math.random() * 3 + 0.5).toFixed(2),
        });
      }
    }

    return dataPoints;
  }
}

import { Injectable } from '@nestjs/common';
import { supabase } from '../config/supabase.config';

@Injectable()
export class RecommendationsService {
  async getRecommendations(
    workspaceId: string,
    platform?: string,
  ): Promise<any> {
    let query = supabase
      .from('audience_recommendations')
      .select('*')
      .eq('workspace_id', workspaceId)
      .in('status', ['NEW', 'VIEWED'])
      .order('priority', { ascending: true })
      .order('confidence_score', { ascending: false })
      .limit(20);

    if (platform) {
      query = query.eq('platform', platform);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data;
  }
}

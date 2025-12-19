import { Injectable, Logger } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const QDRANT_URL = process.env.QDRANT_URL || 'http://qdrant:6333';

export interface DashboardAISettings {
  id: string;
  workspace_id: string;
  enabled: boolean;
  primary_model: string;
  temperature: number;
  top_p: number;
  max_tokens: number;
  memory_depth: number;
  insights_frequency: string;
  explain_enabled: boolean;
  forecast_enabled: boolean;
  anomaly_enabled: boolean;
  auto_refresh: boolean;
  ws_monitor: boolean;
  gpu_monitor: boolean;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class DashboardAISettingsService {
  private readonly logger = new Logger(DashboardAISettingsService.name);

  async getSettings(workspaceId: string): Promise<DashboardAISettings | null> {
    try {
      const { data, error } = await supabase
        .from('dashboard_ai_settings')
        .select('*')
        .eq('workspace_id', workspaceId)
        .maybeSingle();

      if (error) {
        this.logger.error('Error fetching settings:', error);
        throw error;
      }

      if (!data) {
        return await this.createDefaultSettings(workspaceId);
      }

      return data;
    } catch (error) {
      this.logger.error('Error in getSettings:', error);
      throw error;
    }
  }

  async updateSettings(workspaceId: string, updates: any): Promise<DashboardAISettings> {
    try {
      const existing = await this.getSettings(workspaceId);

      if (!existing) {
        await this.createDefaultSettings(workspaceId);
      }

      const { data, error } = await supabase
        .from('dashboard_ai_settings')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('workspace_id', workspaceId)
        .select()
        .single();

      if (error) {
        this.logger.error('Error updating settings:', error);
        throw error;
      }

      this.logger.log(`Updated settings for workspace ${workspaceId}`);
      return data;
    } catch (error) {
      this.logger.error('Error in updateSettings:', error);
      throw error;
    }
  }

  async resetMemory(workspaceId: string): Promise<{ status: string; message: string }> {
    try {
      const collectionName = `chatops_${workspaceId}`;

      try {
        await axios.delete(`${QDRANT_URL}/collections/${collectionName}`);
        this.logger.log(`Deleted Qdrant collection: ${collectionName}`);
      } catch (qdrantError: any) {
        if (qdrantError.response?.status === 404) {
          this.logger.warn(`Collection ${collectionName} not found in Qdrant`);
        } else {
          this.logger.error('Qdrant error:', qdrantError);
        }
      }

      const { error: memoryError } = await supabase
        .from('chatops_memory')
        .delete()
        .eq('agency_id', workspaceId);

      if (memoryError) {
        this.logger.error('Error clearing database memory:', memoryError);
        throw memoryError;
      }

      this.logger.log(`Cleared memory for workspace ${workspaceId}`);

      return {
        status: 'success',
        message: 'Memory cleared successfully'
      };
    } catch (error) {
      this.logger.error('Error in resetMemory:', error);
      return {
        status: 'error',
        message: 'Failed to clear memory'
      };
    }
  }

  async getSystemStatus(workspaceId: string): Promise<any> {
    try {
      const settings = await this.getSettings(workspaceId);

      let qdrantStatus = 'unknown';
      let qdrantCollections = 0;

      try {
        const response = await axios.get(`${QDRANT_URL}/collections`, {
          timeout: 3000
        });
        qdrantStatus = 'online';
        qdrantCollections = response.data.result?.collections?.length || 0;
      } catch (error) {
        qdrantStatus = 'offline';
      }

      const { count: memoryCount } = await supabase
        .from('chatops_memory')
        .select('*', { count: 'exact', head: true })
        .eq('agency_id', workspaceId);

      const { count: insightsCount } = await supabase
        .from('ai_insights')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', workspaceId);

      return {
        settings,
        system: {
          qdrant: {
            status: qdrantStatus,
            collections: qdrantCollections
          },
          memory: {
            count: memoryCount || 0
          },
          insights: {
            count: insightsCount || 0
          },
          model: {
            current: settings?.primary_model || 'mixtral',
            temperature: settings?.temperature || 0.2,
            max_tokens: settings?.max_tokens || 512
          }
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error('Error in getSystemStatus:', error);
      throw error;
    }
  }

  private async createDefaultSettings(workspaceId: string): Promise<DashboardAISettings> {
    try {
      const defaultSettings = {
        workspace_id: workspaceId,
        enabled: true,
        primary_model: 'mixtral',
        temperature: 0.2,
        top_p: 0.9,
        max_tokens: 512,
        memory_depth: 20,
        insights_frequency: '30m',
        explain_enabled: true,
        forecast_enabled: true,
        anomaly_enabled: true,
        auto_refresh: true,
        ws_monitor: true,
        gpu_monitor: false
      };

      const { data, error } = await supabase
        .from('dashboard_ai_settings')
        .insert(defaultSettings)
        .select()
        .single();

      if (error) {
        this.logger.error('Error creating default settings:', error);
        throw error;
      }

      this.logger.log(`Created default settings for workspace ${workspaceId}`);
      return data;
    } catch (error) {
      this.logger.error('Error in createDefaultSettings:', error);
      throw error;
    }
  }
}

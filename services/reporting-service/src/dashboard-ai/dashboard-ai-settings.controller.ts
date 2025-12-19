import { Controller, Get, Put, Body, Param, Post } from '@nestjs/common';
import { DashboardAISettingsService } from './dashboard-ai-settings.service';

interface UpdateSettingsDto {
  enabled?: boolean;
  primary_model?: string;
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  memory_depth?: number;
  insights_frequency?: string;
  explain_enabled?: boolean;
  forecast_enabled?: boolean;
  anomaly_enabled?: boolean;
  auto_refresh?: boolean;
  ws_monitor?: boolean;
  gpu_monitor?: boolean;
}

@Controller('dashboard-ai-settings')
export class DashboardAISettingsController {
  constructor(private readonly service: DashboardAISettingsService) {}

  @Get(':workspaceId')
  async getSettings(@Param('workspaceId') workspaceId: string) {
    return this.service.getSettings(workspaceId);
  }

  @Put(':workspaceId')
  async updateSettings(
    @Param('workspaceId') workspaceId: string,
    @Body() updates: UpdateSettingsDto
  ) {
    return this.service.updateSettings(workspaceId, updates);
  }

  @Post(':workspaceId/reset-memory')
  async resetMemory(@Param('workspaceId') workspaceId: string) {
    return this.service.resetMemory(workspaceId);
  }

  @Get(':workspaceId/status')
  async getStatus(@Param('workspaceId') workspaceId: string) {
    return this.service.getSystemStatus(workspaceId);
  }
}

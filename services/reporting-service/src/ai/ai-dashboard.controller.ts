import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { AIDashboardService } from './ai-dashboard.service';

interface ExplainChartDto {
  series: number[];
  labels: string[];
  metric: string;
  workspace_id: string;
}

interface SummarizeDashboardDto {
  metrics: Record<string, any>;
  workspace_id: string;
}

interface DetectAnomaliesDto {
  series: number[];
  labels: string[];
  metric: string;
  workspace_id: string;
}

interface ForecastDto {
  series: number[];
  labels: string[];
  metric: string;
  days: number;
  workspace_id: string;
}

@Controller('ai-dashboard')
export class AIDashboardController {
  constructor(private readonly aiDashboard: AIDashboardService) {}

  @Post('explain-chart')
  async explainChart(@Body() payload: ExplainChartDto) {
    return this.aiDashboard.explainChart(payload);
  }

  @Post('summarize-dashboard')
  async summarizeDashboard(@Body() payload: SummarizeDashboardDto) {
    return this.aiDashboard.summarizeDashboard(payload);
  }

  @Post('detect-anomalies')
  async detectAnomalies(@Body() payload: DetectAnomaliesDto) {
    return this.aiDashboard.detectAnomalies(payload);
  }

  @Post('forecast')
  async forecast(@Body() payload: ForecastDto) {
    return this.aiDashboard.forecast(payload);
  }

  @Get('insights/history')
  async getInsightsHistory(@Query('workspace_id') workspaceId: string) {
    return this.aiDashboard.getInsightsHistory(workspaceId);
  }
}

import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { createClient } from '@supabase/supabase-js';

const AI_URL = process.env.CHATOPS_LLM_URL || 'http://ai-orchestrator:9200/v1/chat/completions';
const AI_MODEL = process.env.CHATOPS_LLM_MODEL || 'mixtral-8x22b';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export interface ChartExplanation {
  summary: string;
  key_changes: string[];
  trend: string;
  anomalies: string[];
  recommendations: string[];
}

export interface DashboardSummary {
  summary: string;
  opportunities: string[];
  warnings: string[];
  risks: string[];
}

export interface Anomaly {
  index: number;
  label: string;
  value: number;
  type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

export interface Forecast {
  forecast: number[];
  confidence: number;
  trend: string;
  projection_dates: string[];
}

@Injectable()
export class AIDashboardService {
  private readonly logger = new Logger(AIDashboardService.name);

  async explainChart(payload: any): Promise<ChartExplanation> {
    const { series, labels, metric, workspace_id } = payload;

    const prompt = `You are an Analytics Explainer AI for an advertising dashboard.

Dataset Analysis:
Metric: ${metric}
Time Period: ${labels[0]} to ${labels[labels.length - 1]}
Data Points: ${labels.length}
Labels: ${JSON.stringify(labels)}
Values: ${JSON.stringify(series)}

Statistical Summary:
- Min: ${Math.min(...series)}
- Max: ${Math.max(...series)}
- Average: ${(series.reduce((a, b) => a + b, 0) / series.length).toFixed(2)}
- Total: ${series.reduce((a, b) => a + b, 0)}

Analyze this chart data and provide insights. Return ONLY valid JSON with this exact structure:
{
  "summary": "2-3 sentence overview of what this chart shows",
  "key_changes": ["change 1", "change 2", "change 3"],
  "trend": "overall trend description (increasing/decreasing/stable)",
  "anomalies": ["anomaly 1 if any", "anomaly 2 if any"],
  "recommendations": ["actionable recommendation 1", "recommendation 2", "recommendation 3"]
}`;

    try {
      const response = await axios.post(
        AI_URL,
        {
          model: AI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
          max_tokens: 800,
          response_format: { type: 'json_object' }
        },
        { timeout: 30000 }
      );

      const content = response.data.choices[0].message.content;
      const result = JSON.parse(content);

      await this.storeInsight(workspace_id, 'chart_explanation', result, {
        metric,
        data_points: series.length
      });

      return result;
    } catch (error) {
      this.logger.error('Error explaining chart:', error);
      return this.getFallbackExplanation(series, labels, metric);
    }
  }

  async summarizeDashboard(payload: any): Promise<DashboardSummary> {
    const { metrics, workspace_id } = payload;

    const prompt = `You are a Dashboard Intelligence AI analyzing advertising campaign performance.

Dashboard Metrics:
${JSON.stringify(metrics, null, 2)}

Analyze all metrics holistically and provide strategic insights. Return ONLY valid JSON:
{
  "summary": "Overall dashboard health and performance summary in 2-3 sentences",
  "opportunities": ["growth opportunity 1", "opportunity 2", "opportunity 3"],
  "warnings": ["warning 1 if any", "warning 2 if any"],
  "risks": ["risk 1 if any", "risk 2 if any"]
}`;

    try {
      const response = await axios.post(
        AI_URL,
        {
          model: AI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 1000,
          response_format: { type: 'json_object' }
        },
        { timeout: 30000 }
      );

      const content = response.data.choices[0].message.content;
      const result = JSON.parse(content);

      await this.storeInsight(workspace_id, 'dashboard_summary', result, {
        metric_count: Object.keys(metrics).length
      });

      return result;
    } catch (error) {
      this.logger.error('Error summarizing dashboard:', error);
      return {
        summary: 'Dashboard analysis temporarily unavailable.',
        opportunities: [],
        warnings: [],
        risks: []
      };
    }
  }

  async detectAnomalies(payload: any): Promise<{ anomalies: Anomaly[] }> {
    const { series, labels, metric, workspace_id } = payload;

    const avg = series.reduce((a, b) => a + b, 0) / series.length;
    const stdDev = Math.sqrt(
      series.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / series.length
    );

    const statisticalAnomalies: Anomaly[] = [];

    series.forEach((value, index) => {
      const zScore = Math.abs((value - avg) / stdDev);

      if (zScore > 2) {
        const severity = zScore > 3 ? 'high' : zScore > 2.5 ? 'medium' : 'low';
        const type = value > avg ? 'spike' : 'drop';

        statisticalAnomalies.push({
          index,
          label: labels[index],
          value,
          type,
          severity,
          description: `${type === 'spike' ? 'Unusual increase' : 'Unusual decrease'} detected (${zScore.toFixed(1)}σ from mean)`
        });
      }
    });

    const prompt = `You are an Anomaly Detection AI for advertising metrics.

Metric: ${metric}
Data: ${JSON.stringify(series)}
Labels: ${JSON.stringify(labels)}
Statistical Anomalies Found: ${statisticalAnomalies.length}

Review the data and identify any meaningful anomalies (spikes, drops, patterns). Return ONLY valid JSON:
{
  "anomalies": [
    {
      "index": 0,
      "label": "date",
      "value": 0,
      "type": "spike|drop|plateau|irregular",
      "severity": "low|medium|high",
      "description": "brief explanation"
    }
  ]
}`;

    try {
      const response = await axios.post(
        AI_URL,
        {
          model: AI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
          max_tokens: 1000,
          response_format: { type: 'json_object' }
        },
        { timeout: 30000 }
      );

      const content = response.data.choices[0].message.content;
      const aiAnomalies = JSON.parse(content);

      const combinedAnomalies = [...statisticalAnomalies];

      aiAnomalies.anomalies?.forEach((anomaly: Anomaly) => {
        if (!combinedAnomalies.some(a => a.index === anomaly.index)) {
          combinedAnomalies.push(anomaly);
        }
      });

      await this.storeInsight(workspace_id, 'anomaly_detection', { anomalies: combinedAnomalies }, {
        metric,
        anomaly_count: combinedAnomalies.length
      });

      return { anomalies: combinedAnomalies };
    } catch (error) {
      this.logger.error('Error detecting anomalies:', error);
      return { anomalies: statisticalAnomalies };
    }
  }

  async forecast(payload: any): Promise<Forecast> {
    const { series, labels, metric, days = 7, workspace_id } = payload;

    const recentTrend = series.slice(-7);
    const avgChange = recentTrend.reduce((sum, val, i) => {
      if (i === 0) return 0;
      return sum + (val - recentTrend[i - 1]);
    }, 0) / (recentTrend.length - 1);

    const simpleForecast: number[] = [];
    let lastValue = series[series.length - 1];

    for (let i = 0; i < days; i++) {
      lastValue = Math.max(0, lastValue + avgChange);
      simpleForecast.push(Math.round(lastValue * 100) / 100);
    }

    const prompt = `You are a Forecasting AI for advertising metrics.

Historical Data (last 30 days):
${JSON.stringify(series.slice(-30))}

Recent Trend: ${avgChange > 0 ? 'increasing' : avgChange < 0 ? 'decreasing' : 'stable'}
Simple Linear Forecast: ${JSON.stringify(simpleForecast)}

Generate an improved ${days}-day forecast considering seasonality and patterns. Return ONLY valid JSON:
{
  "forecast": [array of ${days} numbers],
  "confidence": 0.0-1.0,
  "trend": "description",
  "projection_dates": [array of ${days} date strings]
}`;

    try {
      const response = await axios.post(
        AI_URL,
        {
          model: AI_MODEL,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 600,
          response_format: { type: 'json_object' }
        },
        { timeout: 30000 }
      );

      const content = response.data.choices[0].message.content;
      const result = JSON.parse(content);

      const projectionDates: string[] = [];
      const lastDate = new Date(labels[labels.length - 1]);
      for (let i = 1; i <= days; i++) {
        const futureDate = new Date(lastDate);
        futureDate.setDate(futureDate.getDate() + i);
        projectionDates.push(futureDate.toISOString().split('T')[0]);
      }

      const forecast: Forecast = {
        forecast: result.forecast || simpleForecast,
        confidence: result.confidence || 0.7,
        trend: result.trend || (avgChange > 0 ? 'increasing' : avgChange < 0 ? 'decreasing' : 'stable'),
        projection_dates: projectionDates
      };

      await this.storeInsight(workspace_id, 'forecast', forecast, {
        metric,
        days
      });

      return forecast;
    } catch (error) {
      this.logger.error('Error generating forecast:', error);

      const projectionDates: string[] = [];
      const lastDate = new Date(labels[labels.length - 1]);
      for (let i = 1; i <= days; i++) {
        const futureDate = new Date(lastDate);
        futureDate.setDate(futureDate.getDate() + i);
        projectionDates.push(futureDate.toISOString().split('T')[0]);
      }

      return {
        forecast: simpleForecast,
        confidence: 0.6,
        trend: avgChange > 0 ? 'increasing' : avgChange < 0 ? 'decreasing' : 'stable',
        projection_dates: projectionDates
      };
    }
  }

  async getInsightsHistory(workspaceId: string) {
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      return { insights: data || [] };
    } catch (error) {
      this.logger.error('Error fetching insights history:', error);
      return { insights: [] };
    }
  }

  private async storeInsight(workspaceId: string, type: string, result: any, metadata: any) {
    try {
      await supabase.from('ai_insights').insert({
        workspace_id: workspaceId,
        insight_type: type,
        insight_data: result,
        metadata,
        created_at: new Date().toISOString()
      });
    } catch (error) {
      this.logger.error('Error storing insight:', error);
    }
  }

  private getFallbackExplanation(series: number[], labels: string[], metric: string): ChartExplanation {
    const avg = series.reduce((a, b) => a + b, 0) / series.length;
    const total = series.reduce((a, b) => a + b, 0);
    const min = Math.min(...series);
    const max = Math.max(...series);

    const trend = series[series.length - 1] > series[0] ? 'increasing' :
                  series[series.length - 1] < series[0] ? 'decreasing' : 'stable';

    return {
      summary: `${metric} shows ${series.length} data points with an average of ${avg.toFixed(2)}. Total value: ${total.toFixed(2)}.`,
      key_changes: [
        `Peak value: ${max} on ${labels[series.indexOf(max)]}`,
        `Lowest value: ${min} on ${labels[series.indexOf(min)]}`
      ],
      trend: `Overall trend is ${trend}`,
      anomalies: [],
      recommendations: ['Continue monitoring performance', 'Review periods with significant changes']
    };
  }
}

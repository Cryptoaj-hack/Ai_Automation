import { useEffect, useState } from 'react';

interface DashboardSettings {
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
}

export function useDashboardSettings(workspaceId: string) {
  const [settings, setSettings] = useState<DashboardSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch(`/api/dashboard-ai-settings/${workspaceId}`);
        if (!res.ok) throw new Error('Failed to load settings');

        const data = await res.json();
        setSettings(data);
        setError(null);
      } catch (err) {
        console.error('Error loading dashboard settings:', err);
        setError('Failed to load settings');
        setSettings({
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
        });
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [workspaceId]);

  const refreshInterval = settings?.insights_frequency
    ? parseFrequency(settings.insights_frequency)
    : 1800000;

  return {
    settings,
    loading,
    error,
    isEnabled: settings?.enabled ?? true,
    isExplainEnabled: settings?.explain_enabled ?? true,
    isForecastEnabled: settings?.forecast_enabled ?? true,
    isAnomalyEnabled: settings?.anomaly_enabled ?? true,
    isAutoRefreshEnabled: settings?.auto_refresh ?? true,
    refreshInterval
  };
}

function parseFrequency(freq: string): number {
  const map: Record<string, number> = {
    '15m': 900000,
    '30m': 1800000,
    '1h': 3600000,
    '3h': 10800000,
    '6h': 21600000
  };

  return map[freq] || 1800000;
}

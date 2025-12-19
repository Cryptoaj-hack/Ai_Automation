import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceDot, Area, AreaChart } from 'recharts';
import ExplainChartButton from './ExplainChartButton';
import { TrendingUp } from 'lucide-react';

interface Anomaly {
  index: number;
  label: string;
  value: number;
  type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

interface ChartWithAIProps {
  data: Array<{ name: string; value: number; [key: string]: any }>;
  metric: string;
  workspaceId: string;
  showAnnotations?: boolean;
  showForecast?: boolean;
  forecastDays?: number;
}

export default function ChartWithAI({
  data,
  metric,
  workspaceId,
  showAnnotations = true,
  showForecast = false,
  forecastDays = 7
}: ChartWithAIProps) {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [forecast, setForecast] = useState<any[]>([]);
  const [loadingAnomalies, setLoadingAnomalies] = useState(false);
  const [loadingForecast, setLoadingForecast] = useState(false);

  const series = data.map(d => d.value);
  const labels = data.map(d => d.name);

  useEffect(() => {
    if (showAnnotations) {
      detectAnomalies();
    }
  }, [data, showAnnotations]);

  const detectAnomalies = async () => {
    setLoadingAnomalies(true);
    try {
      const res = await fetch('/api/ai-dashboard/anomalies', {
        method: 'POST',
        body: JSON.stringify({
          series,
          labels,
          metric,
          workspace_id: workspaceId
        }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) throw new Error('Failed to detect anomalies');

      const result = await res.json();
      setAnomalies(result.anomalies || []);
    } catch (error) {
      console.error('Error detecting anomalies:', error);
    } finally {
      setLoadingAnomalies(false);
    }
  };

  const loadForecast = async () => {
    setLoadingForecast(true);
    try {
      const res = await fetch('/api/ai-dashboard/forecast', {
        method: 'POST',
        body: JSON.stringify({
          series,
          labels,
          metric,
          days: forecastDays,
          workspace_id: workspaceId
        }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) throw new Error('Failed to generate forecast');

      const result = await res.json();

      const forecastData = result.projection_dates.map((date: string, i: number) => ({
        name: date,
        value: null,
        forecast: result.forecast[i],
        isForecast: true
      }));

      setForecast(forecastData);
    } catch (error) {
      console.error('Error generating forecast:', error);
    } finally {
      setLoadingForecast(false);
    }
  };

  const chartData = showForecast && forecast.length > 0
    ? [...data.map(d => ({ ...d, forecast: null })), ...forecast]
    : data;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">{metric}</h3>
        <div className="flex items-center gap-2">
          {!showForecast && (
            <button
              onClick={loadForecast}
              disabled={loadingForecast}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md transition-colors disabled:opacity-50"
            >
              <TrendingUp size={16} />
              {loadingForecast ? 'Forecasting...' : 'Forecast'}
            </button>
          )}
          <ExplainChartButton
            data={{ series, labels, metric }}
            workspaceId={workspaceId}
          />
        </div>
      </div>

      {showAnnotations && anomalies.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm font-medium text-yellow-900 mb-2">
            {anomalies.length} anomal{anomalies.length === 1 ? 'y' : 'ies'} detected
          </p>
          <div className="space-y-1">
            {anomalies.slice(0, 3).map((anomaly, i) => (
              <p key={i} className="text-xs text-yellow-800">
                • {anomaly.label}: {anomaly.description}
              </p>
            ))}
          </div>
        </div>
      )}

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="name"
            stroke="#64748b"
            fontSize={12}
            tickFormatter={(value) => {
              const date = new Date(value);
              return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }}
          />
          <YAxis stroke="#64748b" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              fontSize: '12px'
            }}
          />
          <Legend />

          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>

          <Area
            type="monotone"
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#colorValue)"
            name="Actual"
          />

          {showForecast && forecast.length > 0 && (
            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Forecast"
            />
          )}

          {showAnnotations && anomalies.map((anomaly) => (
            <ReferenceDot
              key={anomaly.index}
              x={anomaly.label}
              y={anomaly.value}
              r={6}
              fill={getSeverityColor(anomaly.severity)}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>

      {loadingAnomalies && (
        <div className="mt-2 text-center text-sm text-slate-500">
          Detecting anomalies...
        </div>
      )}

      {showForecast && forecast.length > 0 && (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm font-medium text-green-900">
            {forecastDays}-day forecast generated
          </p>
          <p className="text-xs text-green-700 mt-1">
            Projected trend based on historical patterns
          </p>
        </div>
      )}
    </div>
  );
}

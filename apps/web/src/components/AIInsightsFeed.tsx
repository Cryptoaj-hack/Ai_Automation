import { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, Lightbulb, Clock } from 'lucide-react';

interface Insight {
  id: string;
  timestamp: string;
  insight_type: string;
  insight_data: {
    summary?: string;
    opportunities?: string[];
    warnings?: string[];
    risks?: string[];
  };
}

interface AIInsightsFeedProps {
  workspaceId: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export default function AIInsightsFeed({
  workspaceId,
  autoRefresh = true,
  refreshInterval = 1800000
}: AIInsightsFeedProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const loadInsights = async () => {
    try {
      const res = await fetch(`/api/ai-insights/feed?workspace_id=${workspaceId}&limit=5`);
      if (!res.ok) throw new Error('Failed to load insights');

      const data = await res.json();
      setInsights(data.insights || []);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();

    if (autoRefresh) {
      const interval = setInterval(loadInsights, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [workspaceId, autoRefresh, refreshInterval]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (insights.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="text-center py-8">
          <Lightbulb className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-2 text-slate-600">No insights available yet</p>
          <p className="text-sm text-slate-500 mt-1">Insights will appear as you use the dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">AI Insights</h3>
        {lastUpdate && (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock size={12} />
            <span>Updated {lastUpdate.toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      <div className="divide-y divide-slate-200">
        {insights.map((insight) => {
          const data = insight.insight_data;

          return (
            <div key={insight.id} className="p-6 space-y-4">
              {data.summary && (
                <p className="text-slate-900">{data.summary}</p>
              )}

              {data.opportunities && data.opportunities.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp size={16} className="text-green-600" />
                    <h4 className="text-sm font-semibold text-slate-700">Opportunities</h4>
                  </div>
                  <ul className="space-y-1 ml-6">
                    {data.opportunities.map((opp, i) => (
                      <li key={i} className="text-sm text-slate-700">• {opp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.warnings && data.warnings.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} className="text-yellow-600" />
                    <h4 className="text-sm font-semibold text-slate-700">Warnings</h4>
                  </div>
                  <ul className="space-y-1 ml-6">
                    {data.warnings.map((warn, i) => (
                      <li key={i} className="text-sm text-slate-700">• {warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.risks && data.risks.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} className="text-red-600" />
                    <h4 className="text-sm font-semibold text-slate-700">Risks</h4>
                  </div>
                  <ul className="space-y-1 ml-6">
                    {data.risks.map((risk, i) => (
                      <li key={i} className="text-sm text-slate-700">• {risk}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-xs text-slate-500">
                {new Date(insight.timestamp).toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200">
        <button
          onClick={loadInsights}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Refresh Insights
        </button>
      </div>
    </div>
  );
}

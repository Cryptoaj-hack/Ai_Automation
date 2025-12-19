import { useState } from 'react';
import { MessageCircle } from 'lucide-react';

interface ExplainChartButtonProps {
  data: {
    series: number[];
    labels: string[];
    metric: string;
  };
  workspaceId: string;
}

interface ChartExplanation {
  summary: string;
  key_changes: string[];
  trend: string;
  anomalies: string[];
  recommendations: string[];
}

export default function ExplainChartButton({ data, workspaceId }: ExplainChartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<ChartExplanation | null>(null);
  const [showModal, setShowModal] = useState(false);

  async function handleExplain() {
    setLoading(true);
    setShowModal(true);

    try {
      const res = await fetch('/api/ai-dashboard/explain', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          workspace_id: workspaceId
        }),
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) throw new Error('Failed to explain chart');

      const json = await res.json();
      setExplanation(json);
    } catch (error) {
      console.error('Error explaining chart:', error);
      setExplanation({
        summary: 'Unable to generate explanation at this time.',
        key_changes: [],
        trend: '',
        anomalies: [],
        recommendations: []
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={handleExplain}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
      >
        <MessageCircle size={16} />
        Explain This Chart
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  Chart Analysis: {data.metric}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              {loading ? (
                <div className="py-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="mt-4 text-slate-600">Analyzing chart data...</p>
                </div>
              ) : explanation ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-2">Summary</h3>
                    <p className="text-slate-900">{explanation.summary}</p>
                  </div>

                  {explanation.key_changes.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 mb-2">Key Changes</h3>
                      <ul className="space-y-1">
                        {explanation.key_changes.map((change, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-blue-600 mt-1">•</span>
                            <span className="text-slate-700">{change}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {explanation.trend && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 mb-2">Trend</h3>
                      <p className="text-slate-700">{explanation.trend}</p>
                    </div>
                  )}

                  {explanation.anomalies.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 mb-2">Anomalies Detected</h3>
                      <ul className="space-y-1">
                        {explanation.anomalies.map((anomaly, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-yellow-600 mt-1">⚠</span>
                            <span className="text-slate-700">{anomaly}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {explanation.recommendations.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 mb-2">Recommendations</h3>
                      <ul className="space-y-1">
                        {explanation.recommendations.map((rec, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-green-600 mt-1">✓</span>
                            <span className="text-slate-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : null}

              <div className="mt-6 pt-4 border-t border-slate-200">
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

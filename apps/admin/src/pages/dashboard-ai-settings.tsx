import { useEffect, useState } from 'react';
import { Settings, Cpu, Database, Zap, RefreshCw, AlertCircle } from 'lucide-react';

interface AISettings {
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
}

interface SystemStatus {
  qdrant: {
    status: string;
    collections: number;
  };
  memory: {
    count: number;
  };
  insights: {
    count: number;
  };
  model: {
    current: string;
    temperature: number;
    max_tokens: number;
  };
}

export default function DashboardAISettingsPage() {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const workspaceId = 'demo-workspace';

  async function loadSettings() {
    try {
      const res = await fetch(`/api/dashboard-ai-settings/${workspaceId}`);
      if (!res.ok) throw new Error('Failed to load settings');

      const data = await res.json();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadStatus() {
    try {
      const res = await fetch(`/api/dashboard-ai-settings/${workspaceId}/status`);
      if (!res.ok) throw new Error('Failed to load status');

      const data = await res.json();
      setStatus(data.system);
    } catch (error) {
      console.error('Error loading status:', error);
    }
  }

  async function saveSettings() {
    setSaving(true);
    try {
      const res = await fetch(`/api/dashboard-ai-settings/${workspaceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (!res.ok) throw new Error('Failed to save settings');

      alert('Settings updated successfully!');
      await loadStatus();
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  async function resetMemory() {
    if (!confirm('Are you sure you want to clear all AI memory? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/dashboard-ai-settings/${workspaceId}/reset-memory`, {
        method: 'POST'
      });

      if (!res.ok) throw new Error('Failed to reset memory');

      alert('Memory cleared successfully!');
      await loadStatus();
    } catch (error) {
      console.error('Error resetting memory:', error);
      alert('Failed to clear memory');
    }
  }

  useEffect(() => {
    loadSettings();
    loadStatus();
  }, []);

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-600">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings size={32} className="text-blue-600" />
            <h1 className="text-3xl font-bold text-slate-900">Dashboard AI Settings</h1>
          </div>
          <p className="text-slate-600">
            Configure AI-powered features for your dashboard analytics
          </p>
        </div>

        {status && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-2">
                <Database size={20} className="text-blue-600" />
                <h3 className="font-semibold text-slate-900">Qdrant</h3>
              </div>
              <p className={`text-2xl font-bold ${status.qdrant.status === 'online' ? 'text-green-600' : 'text-red-600'}`}>
                {status.qdrant.status}
              </p>
              <p className="text-xs text-slate-500">{status.qdrant.collections} collections</p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-2">
                <Database size={20} className="text-purple-600" />
                <h3 className="font-semibold text-slate-900">Memory</h3>
              </div>
              <p className="text-2xl font-bold text-slate-900">{status.memory.count}</p>
              <p className="text-xs text-slate-500">stored entries</p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={20} className="text-yellow-600" />
                <h3 className="font-semibold text-slate-900">Insights</h3>
              </div>
              <p className="text-2xl font-bold text-slate-900">{status.insights.count}</p>
              <p className="text-xs text-slate-500">generated</p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-2">
                <Cpu size={20} className="text-green-600" />
                <h3 className="font-semibold text-slate-900">Model</h3>
              </div>
              <p className="text-lg font-bold text-slate-900">{status.model.current}</p>
              <p className="text-xs text-slate-500">T={status.model.temperature}</p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <Zap className={settings.enabled ? 'text-green-600' : 'text-slate-400'} size={24} />
                  <div>
                    <h3 className="font-semibold text-slate-900">Enable Dashboard AI</h3>
                    <p className="text-sm text-slate-600">Master toggle for all AI features</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-900 mb-2">Primary Local Model</label>
              <select
                value={settings.primary_model}
                onChange={(e) => setSettings({ ...settings, primary_model: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="mixtral">Mixtral 8x22B (Recommended)</option>
                <option value="llama3">LLaMA 3 70B</option>
                <option value="qwen">Qwen 2.5 72B</option>
                <option value="codellama">CodeLlama 34B</option>
                <option value="mistral">Mistral 7B</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">Select the primary LLM for insights and forecasting</p>
            </div>

            <div>
              <label className="block font-medium text-slate-900 mb-2">Insights Frequency</label>
              <select
                value={settings.insights_frequency}
                onChange={(e) => setSettings({ ...settings, insights_frequency: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="15m">Every 15 minutes</option>
                <option value="30m">Every 30 minutes</option>
                <option value="1h">Every 1 hour</option>
                <option value="3h">Every 3 hours</option>
                <option value="6h">Every 6 hours</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">How often to generate new insights</p>
            </div>

            <div>
              <label className="block font-medium text-slate-900 mb-2">Temperature</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={settings.temperature}
                onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">LLM creativity (0.0 = precise, 2.0 = creative)</p>
            </div>

            <div>
              <label className="block font-medium text-slate-900 mb-2">Top P</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={settings.top_p}
                onChange={(e) => setSettings({ ...settings, top_p: parseFloat(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">Nucleus sampling parameter</p>
            </div>

            <div>
              <label className="block font-medium text-slate-900 mb-2">Max Tokens</label>
              <input
                type="number"
                step="1"
                min="128"
                max="4096"
                value={settings.max_tokens}
                onChange={(e) => setSettings({ ...settings, max_tokens: parseInt(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">Maximum tokens per response</p>
            </div>

            <div>
              <label className="block font-medium text-slate-900 mb-2">Memory Depth</label>
              <input
                type="number"
                step="1"
                min="5"
                max="100"
                value={settings.memory_depth}
                onChange={(e) => setSettings({ ...settings, memory_depth: parseInt(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">Number of conversation turns to remember</p>
            </div>

            <div className="col-span-2">
              <h3 className="font-semibold text-slate-900 mb-4">Feature Toggles</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { key: 'explain_enabled', label: 'Chart Explanations', icon: '📊' },
                  { key: 'forecast_enabled', label: 'Forecasting', icon: '📈' },
                  { key: 'anomaly_enabled', label: 'Anomaly Detection', icon: '⚠️' },
                  { key: 'auto_refresh', label: 'Auto Refresh', icon: '🔄' },
                  { key: 'ws_monitor', label: 'WebSocket Monitor', icon: '🌐' },
                  { key: 'gpu_monitor', label: 'GPU Monitoring', icon: '🖥️' }
                ].map(({ key, label, icon }) => (
                  <label key={key} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings[key as keyof AISettings] as boolean}
                      onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                      className="w-4 h-4 text-blue-600 bg-slate-100 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm">
                      <span className="mr-2">{icon}</span>
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={resetMemory}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              <AlertCircle size={18} />
              Clear AI Memory
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={loadStatus}
                className="flex items-center gap-2 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <RefreshCw size={18} />
                Refresh Status
              </button>
              <button
                onClick={saveSettings}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-yellow-900">
              <p className="font-medium mb-1">Important Notes:</p>
              <ul className="list-disc ml-4 space-y-1">
                <li>Changes take effect immediately on the dashboard</li>
                <li>Clearing memory removes all conversation history and cached insights</li>
                <li>Higher temperature values increase creativity but may reduce accuracy</li>
                <li>GPU monitoring requires vLLM or compatible inference server</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

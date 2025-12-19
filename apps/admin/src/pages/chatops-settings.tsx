import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const getSupabaseClient = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  );
};

interface DevModeSettings {
  enabled: boolean;
  auto_apply_patches: boolean;
  require_approval: boolean;
  auto_run_tests: boolean;
  allowed_directories: string[];
  llm_model: string;
  max_tokens: number;
  temperature: number;
  log_verbosity: string;
}

export default function ChatOpsSettings() {
  const [settings, setSettings] = useState<DevModeSettings>({
    enabled: false,
    auto_apply_patches: false,
    require_approval: true,
    auto_run_tests: true,
    allowed_directories: ['services', 'apps', 'infra', 'scripts'],
    llm_model: 'mixtral-8x22b',
    max_tokens: 2000,
    temperature: 0.2,
    log_verbosity: 'info'
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('chatops_config')
        .select('*')
        .eq('config_key', 'developer_mode')
        .maybeSingle();

      if (data && data.config_value) {
        setSettings(data.config_value as DevModeSettings);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setMessage('Supabase client not available');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('chatops_config')
        .upsert({
          config_key: 'developer_mode',
          config_value: settings,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setMessage('Settings saved successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to save settings');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const addDirectory = () => {
    const dir = prompt('Enter directory name:');
    if (dir && !settings.allowed_directories.includes(dir)) {
      setSettings({
        ...settings,
        allowed_directories: [...settings.allowed_directories, dir]
      });
    }
  };

  const removeDirectory = (dir: string) => {
    setSettings({
      ...settings,
      allowed_directories: settings.allowed_directories.filter(d => d !== dir)
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-600">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200">
          <div className="px-6 py-5 border-b border-slate-200">
            <h1 className="text-2xl font-semibold text-slate-900">
              ChatOps Developer Mode Settings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Configure autonomous developer capabilities for ChatOps
            </p>
          </div>

          <div className="px-6 py-6 space-y-6">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div>
                <h3 className="font-medium text-blue-900">Enable Developer Mode</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Allow ChatOps to read, write, and modify code autonomously
                </p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, enabled: !settings.enabled })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.enabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-slate-900">Automation Settings</h3>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.auto_apply_patches}
                  onChange={(e) => setSettings({ ...settings, auto_apply_patches: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <div>
                  <div className="text-sm font-medium text-slate-900">Auto-apply patches</div>
                  <div className="text-xs text-slate-600">Automatically apply code patches without confirmation</div>
                </div>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.require_approval}
                  onChange={(e) => setSettings({ ...settings, require_approval: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <div>
                  <div className="text-sm font-medium text-slate-900">Require approval for changes</div>
                  <div className="text-xs text-slate-600">Ask for human approval before writing files</div>
                </div>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.auto_run_tests}
                  onChange={(e) => setSettings({ ...settings, auto_run_tests: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <div>
                  <div className="text-sm font-medium text-slate-900">Auto-run tests</div>
                  <div className="text-xs text-slate-600">Automatically run tests after code changes</div>
                </div>
              </label>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-slate-900">Allowed Directories</h3>
              <p className="text-sm text-slate-600">
                ChatOps can only write files in these directories
              </p>
              <div className="flex flex-wrap gap-2">
                {settings.allowed_directories.map(dir => (
                  <span
                    key={dir}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-sm"
                  >
                    {dir}
                    <button
                      onClick={() => removeDirectory(dir)}
                      className="text-slate-500 hover:text-red-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <button
                  onClick={addDirectory}
                  className="px-3 py-1 border-2 border-dashed border-slate-300 text-slate-600 rounded-md text-sm hover:border-slate-400"
                >
                  + Add Directory
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-slate-900">LLM Configuration</h3>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Model
                </label>
                <select
                  value={settings.llm_model}
                  onChange={(e) => setSettings({ ...settings, llm_model: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="mixtral-8x22b">Mixtral 8x22B</option>
                  <option value="qwen-2.5-72b">Qwen 2.5 72B</option>
                  <option value="mistral-7b">Mistral 7B</option>
                  <option value="codellama-34b">CodeLlama 34B</option>
                  <option value="deepseek-coder-33b">DeepSeek Coder 33B</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Max Tokens: {settings.max_tokens}
                </label>
                <input
                  type="range"
                  min="500"
                  max="8000"
                  step="100"
                  value={settings.max_tokens}
                  onChange={(e) => setSettings({ ...settings, max_tokens: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Temperature: {settings.temperature}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                  className="w-full"
                />
                <p className="text-xs text-slate-600 mt-1">
                  Lower = more deterministic, Higher = more creative
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Log Verbosity
                </label>
                <select
                  value={settings.log_verbosity}
                  onChange={(e) => setSettings({ ...settings, log_verbosity: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="debug">Debug</option>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <button
                onClick={saveSettings}
                disabled={saving}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed font-medium"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
              {message && (
                <p className={`mt-2 text-sm text-center ${
                  message.includes('success') ? 'text-green-600' : 'text-red-600'
                }`}>
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-medium text-yellow-900">Security Notice</h3>
          <ul className="mt-2 text-sm text-yellow-800 space-y-1 list-disc list-inside">
            <li>Developer mode grants ChatOps extensive permissions</li>
            <li>All file operations are logged and require owner role</li>
            <li>Protected files (.env, package.json) cannot be modified</li>
            <li>Changes outside allowed directories are blocked</li>
            <li>Approval workflows remain active for destructive operations</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

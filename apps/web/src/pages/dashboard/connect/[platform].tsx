import { supabase } from '../../../lib/supabase';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '../../../contexts/AuthContext';

const platformInfo: any = {
  meta: {
    name: 'Meta Ads',
    icon: '📘',
    instructions: [
      'You will be redirected to Facebook',
      'Login with your Facebook account',
      'Grant permissions to manage your ad accounts',
      'Select the ad accounts you want to connect'
    ]
  },
  google: {
    name: 'Google Ads',
    icon: '🔍',
    instructions: [
      'You will be redirected to Google',
      'Login with your Google account',
      'Grant permissions to access Google Ads',
      'Select the ad accounts you want to connect'
    ]
  },
  bing: {
    name: 'Bing Ads',
    icon: '🔷',
    instructions: [
      'You will be redirected to Microsoft',
      'Login with your Microsoft account',
      'Grant permissions to access Bing Ads',
      'Select the ad accounts you want to connect'
    ]
  },
  linkedin: {
    name: 'LinkedIn Ads',
    icon: '💼',
    instructions: [
      'You will be redirected to LinkedIn',
      'Login with your LinkedIn account',
      'Grant permissions to access Campaign Manager',
      'Select the ad accounts you want to connect'
    ]
  }
};

export default function ConnectPlatform() {
  const router = useRouter();
  const { platform } = router.query;
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'instructions' | 'mock-accounts' | 'success'>('instructions');
  const [mockAccounts, setMockAccounts] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user]);

  const info = platform ? platformInfo[platform as string] : null;

  const handleStartConnection = async () => {
    setLoading(true);

    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/oauth/${platform}/authorize`;

      window.location.href = apiUrl;
    } catch (error) {
      alert('Failed to start OAuth flow');
      setLoading(false);
    }
  };

  const handleConnectAccount = async () => {
    if (!selectedAccount) return;

    setLoading(true);

    const accountData = mockAccounts.find(acc => acc.id === selectedAccount);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/ad-accounts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          platform: (platform as string).toUpperCase(),
          account_name: accountData.name,
          account_id: selectedAccount,
          status: 'active'
        })
      });

      if (response.ok) {
        const tokenResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/oauth/tokens/store`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            provider: platform,
            accessToken: `mock_access_token_${Date.now()}`,
            refreshToken: `mock_refresh_token_${Date.now()}`,
            expiresIn: 3600,
            scope: 'ads_management,ads_read'
          })
        });

        if (tokenResponse.ok) {
          setStep('success');
        }
      } else {
        alert('Failed to connect account');
      }
    } catch (err) {
      alert('Failed to connect account');
    } finally {
      setLoading(false);
    }
  };

  if (!info) {
    return <div>Invalid platform</div>;
  }

  return (
    <>
      <Head>
        <title>Connect {info.name} - Dashboard</title>
      </Head>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full">
          {step === 'instructions' && (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-center mb-6">
                <span className="text-6xl mb-4 block">{info.icon}</span>
                <h1 className="text-3xl font-bold text-gray-900">Connect {info.name}</h1>
                <p className="text-gray-600 mt-2">Follow these steps to connect your account</p>
              </div>

              <div className="space-y-4 mb-8">
                {info.instructions.map((instruction: string, index: number) => (
                  <div key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                      {index + 1}
                    </span>
                    <p className="text-gray-700 pt-1">{instruction}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => router.push('/dashboard/ad-accounts')}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStartConnection}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                >
                  {loading ? 'Connecting...' : 'Continue'}
                </button>
              </div>
            </div>
          )}

          {step === 'mock-accounts' && (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-center mb-6">
                <span className="text-6xl mb-4 block">{info.icon}</span>
                <h1 className="text-3xl font-bold text-gray-900">Select Account</h1>
                <p className="text-gray-600 mt-2">Choose which account to connect</p>
              </div>

              <div className="space-y-3 mb-8">
                {mockAccounts.map(account => (
                  <label
                    key={account.id}
                    className={`block p-4 border-2 rounded-lg cursor-pointer transition ${
                      selectedAccount === account.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="account"
                      value={account.id}
                      checked={selectedAccount === account.id}
                      onChange={(e) => setSelectedAccount(e.target.value)}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{account.name}</p>
                        <p className="text-sm text-gray-500">ID: {account.id}</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        {account.status}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep('instructions')}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Back
                </button>
                <button
                  onClick={handleConnectAccount}
                  disabled={!selectedAccount || loading}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                >
                  {loading ? 'Connecting...' : 'Connect Account'}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <div className="mb-6">
                <span className="text-6xl block mb-4">✅</span>
                <h1 className="text-3xl font-bold text-gray-900">Successfully Connected!</h1>
                <p className="text-gray-600 mt-2">
                  Your {info.name} account has been connected
                </p>
              </div>

              <button
                onClick={() => router.push('/dashboard/ad-accounts')}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Go to Ad Accounts
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

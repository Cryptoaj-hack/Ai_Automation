import { supabase } from '../../lib/supabase';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';

interface AdAccount {
  id: string;
  platform: string;
  account_name: string;
  account_id: string;
  status: string;
  created_at: string;
}

const platformInfo = {
  META: {
    name: 'Meta Ads',
    description: 'Facebook & Instagram advertising',
    icon: '📘',
    color: 'blue'
  },
  GOOGLE: {
    name: 'Google Ads',
    description: 'Search, Display & YouTube advertising',
    icon: '🔍',
    color: 'red'
  },
  BING: {
    name: 'Bing Ads',
    description: 'Microsoft Advertising',
    icon: '🔷',
    color: 'cyan'
  },
  LINKEDIN: {
    name: 'LinkedIn Ads',
    description: 'Professional B2B advertising',
    icon: '💼',
    color: 'blue'
  }
};

export default function AdAccounts() {
  const { user } = useAuth();
  const router = useRouter();
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    fetchAdAccounts();
  }, [user]);

  const fetchAdAccounts = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/ad-accounts`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAdAccounts(data);
      }
    } catch (err) {
      setError('Failed to load ad accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (platform: string) => {
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/oauth/${platform.toLowerCase()}/authorize`;
    } catch (error) {
      console.error('Failed to connect:', error);
      alert('Failed to start connection');
    }
  };

  const handleDisconnect = async (accountId: string) => {
    if (!confirm('Are you sure you want to disconnect this account?')) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/ad-accounts/${accountId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (response.ok) {
        fetchAdAccounts();
      }
    } catch (err) {
      alert('Failed to disconnect account');
    }
  };

  const connectedPlatforms = new Set(adAccounts.map(acc => acc.platform));

  return (
    <>
      <Head>
        <title>Ad Accounts - Dashboard</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-8">
                <Link href="/dashboard" className="text-xl font-bold text-gray-900">
                  Ad Agency SaaS
                </Link>
                <div className="hidden md:flex gap-6">
                  <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                    Dashboard
                  </Link>
                  <Link href="/dashboard/ad-accounts" className="text-blue-600 font-semibold">
                    Ad Accounts
                  </Link>
                  <Link href="/dashboard/campaigns" className="text-gray-600 hover:text-gray-900">
                    Campaigns
                  </Link>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">{user?.email}</span>
                <button
                  onClick={() => router.push('/auth/login')}
                  className="text-sm text-gray-600 hover:text-gray-900"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Ad Accounts</h1>
            <p className="text-gray-600 mt-2">Connect your advertising platforms to manage campaigns</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {Object.entries(platformInfo).map(([key, info]) => {
              const isConnected = connectedPlatforms.has(key);
              const account = adAccounts.find(acc => acc.platform === key);

              return (
                <div key={key} className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{info.icon}</span>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{info.name}</h3>
                        <p className="text-sm text-gray-500">{info.description}</p>
                      </div>
                    </div>
                    {isConnected && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        Connected
                      </span>
                    )}
                  </div>

                  {isConnected && account ? (
                    <div className="mt-4 p-3 bg-gray-50 rounded border">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Account:</span> {account.account_name}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        ID: {account.account_id}
                      </p>
                      <button
                        onClick={() => handleDisconnect(account.id)}
                        className="mt-3 text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        Disconnect
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleConnect(key)}
                      className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                    >
                      Connect {info.name}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {adAccounts.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Connected Accounts</h2>
              <div className="space-y-3">
                {adAccounts.map(account => (
                  <div key={account.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{platformInfo[account.platform as keyof typeof platformInfo].icon}</span>
                      <div>
                        <p className="font-medium text-gray-900">{account.account_name}</p>
                        <p className="text-sm text-gray-500">{account.account_id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        account.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {account.status}
                      </span>
                      <button
                        onClick={() => handleDisconnect(account.id)}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

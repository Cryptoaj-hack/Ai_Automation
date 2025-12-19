import { supabase } from '../../lib/supabase';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';

interface Campaign {
  id: string;
  campaign_name: string;
  platform: string;
  status: string;
  budget: number;
  budget_type: string;
  created_at: string;
  ad_accounts?: any;
}

export default function Campaigns() {
  const { user } = useAuth();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'draft' | 'published' | 'paused'>('all');

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    fetchCampaigns();
  }, [user]);

  const fetchCampaigns = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_CAMPAIGNS_API_URL || 'http://localhost:3002'}/campaigns`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCampaigns(data);
      }
    } catch (err) {
      console.error('Failed to load campaigns', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCampaigns = filter === 'all'
    ? campaigns
    : campaigns.filter(c => c.status === filter);

  const statusColors: any = {
    draft: 'bg-gray-100 text-gray-700',
    pending: 'bg-yellow-100 text-yellow-700',
    published: 'bg-green-100 text-green-700',
    paused: 'bg-orange-100 text-orange-700',
    completed: 'bg-blue-100 text-blue-700',
    error: 'bg-red-100 text-red-700'
  };

  const platformIcons: any = {
    META: '📘',
    GOOGLE: '🔍',
    BING: '🔷',
    LINKEDIN: '💼'
  };

  return (
    <>
      <Head>
        <title>Campaigns - Dashboard</title>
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
                  <Link href="/dashboard/ad-accounts" className="text-gray-600 hover:text-gray-900">
                    Ad Accounts
                  </Link>
                  <Link href="/dashboard/campaigns" className="text-blue-600 font-semibold">
                    Campaigns
                  </Link>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">{user?.email}</span>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
              <p className="text-gray-600 mt-2">Manage your advertising campaigns</p>
            </div>
            <Link
              href="/dashboard/campaigns/create"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Create Campaign
            </Link>
          </div>

          <div className="flex gap-2 mb-6">
            {['all', 'draft', 'published', 'paused'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status as any)}
                className={`px-4 py-2 rounded-lg font-medium capitalize ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <p className="text-gray-600">Loading campaigns...</p>
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <p className="text-xl text-gray-600 mb-4">No campaigns found</p>
              <Link
                href="/dashboard/campaigns/create"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Create Your First Campaign
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredCampaigns.map(campaign => (
                <div
                  key={campaign.id}
                  className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition cursor-pointer"
                  onClick={() => router.push(`/dashboard/campaigns/${campaign.id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <span className="text-3xl">{platformIcons[campaign.platform] || '📱'}</span>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{campaign.campaign_name}</h3>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm text-gray-500">
                            {campaign.platform}
                          </span>
                          {campaign.ad_accounts && (
                            <span className="text-sm text-gray-500">
                              {campaign.ad_accounts.account_name}
                            </span>
                          )}
                          <span className="text-sm font-medium text-gray-900">
                            ${campaign.budget} / {campaign.budget_type}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[campaign.status] || 'bg-gray-100 text-gray-700'}`}>
                      {campaign.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}

import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

interface Campaign {
  id: string;
  campaign_name: string;
  platform: string;
  status: string;
  budget: number;
  budget_type: string;
  created_at: string;
  users?: any;
  ad_accounts?: any;
  businesses?: any;
}

export default function AdminCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    platform: 'all',
    status: 'all'
  });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    setLoading(true);
    setTimeout(() => {
      setCampaigns([
        {
          id: '1',
          campaign_name: 'Demo Campaign - Brand Awareness',
          platform: 'META',
          status: 'draft',
          budget: 100,
          budget_type: 'daily',
          created_at: new Date().toISOString(),
          users: { email: 'agency@example.com', name: 'Agency User' },
          ad_accounts: { account_name: 'Demo Meta Account', platform: 'META' }
        }
      ]);
      setLoading(false);
    }, 1000);
  };

  const handleApprove = async (campaignId: string) => {
    if (confirm('Approve this campaign?')) {
      alert('Campaign approved (mock)');
      fetchCampaigns();
    }
  };

  const handleReject = async (campaignId: string) => {
    if (confirm('Reject this campaign?')) {
      alert('Campaign rejected (mock)');
      fetchCampaigns();
    }
  };

  const filteredCampaigns = campaigns.filter(campaign => {
    if (filter.platform !== 'all' && campaign.platform !== filter.platform) return false;
    if (filter.status !== 'all' && campaign.status !== filter.status) return false;
    return true;
  });

  const platformIcons: any = {
    META: '📘',
    GOOGLE: '🔍',
    BING: '🔷',
    LINKEDIN: '💼'
  };

  const statusColors: any = {
    draft: 'bg-gray-100 text-gray-700',
    pending: 'bg-yellow-100 text-yellow-700',
    published: 'bg-green-100 text-green-700',
    paused: 'bg-orange-100 text-orange-700',
    error: 'bg-red-100 text-red-700'
  };

  return (
    <>
      <Head>
        <title>Campaign Management - Admin</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-8">
                <Link href="/" className="text-xl font-bold text-gray-900">
                  Admin Panel
                </Link>
                <div className="hidden md:flex gap-6">
                  <Link href="/" className="text-gray-600 hover:text-gray-900">
                    Dashboard
                  </Link>
                  <Link href="/campaigns" className="text-blue-600 font-semibold">
                    Campaigns
                  </Link>
                  <Link href="/users" className="text-gray-600 hover:text-gray-900">
                    Users
                  </Link>
                  <Link href="/agencies" className="text-gray-600 hover:text-gray-900">
                    Agencies
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Campaign Management</h1>
            <p className="text-gray-600 mt-2">Review and moderate user campaigns</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Platform
                </label>
                <select
                  value={filter.platform}
                  onChange={(e) => setFilter({ ...filter, platform: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="all">All Platforms</option>
                  <option value="META">Meta</option>
                  <option value="GOOGLE">Google</option>
                  <option value="BING">Bing</option>
                  <option value="LINKEDIN">LinkedIn</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={filter.status}
                  onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="pending">Pending</option>
                  <option value="published">Published</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <p className="text-gray-600">Loading campaigns...</p>
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <p className="text-gray-600">No campaigns found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCampaigns.map(campaign => (
                <div key={campaign.id} className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <span className="text-3xl">{platformIcons[campaign.platform]}</span>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{campaign.campaign_name}</h3>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm">
                          <span className="text-gray-600">
                            <span className="font-medium">User:</span> {campaign.users?.email || 'N/A'}
                          </span>
                          <span className="text-gray-600">
                            <span className="font-medium">Account:</span> {campaign.ad_accounts?.account_name || 'N/A'}
                          </span>
                          <span className="text-gray-600">
                            <span className="font-medium">Budget:</span> ${campaign.budget} / {campaign.budget_type}
                          </span>
                          <span className="text-gray-600">
                            <span className="font-medium">Created:</span> {new Date(campaign.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[campaign.status]}`}>
                      {campaign.status}
                    </span>
                  </div>

                  {campaign.status === 'pending' && (
                    <div className="flex gap-3 pt-4 border-t">
                      <button
                        onClick={() => handleApprove(campaign.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm"
                      >
                        Approve Campaign
                      </button>
                      <button
                        onClick={() => handleReject(campaign.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm"
                      >
                        Reject Campaign
                      </button>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">
                        View Details
                      </button>
                    </div>
                  )}

                  {campaign.status === 'draft' && (
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-500">Campaign is in draft status. Waiting for user to submit.</p>
                    </div>
                  )}

                  {campaign.status === 'published' && (
                    <div className="flex gap-3 pt-4 border-t">
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm">
                        View Performance
                      </button>
                      <button className="px-4 py-2 border border-orange-300 text-orange-700 rounded-lg hover:bg-orange-50 font-medium text-sm">
                        Pause Campaign
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}

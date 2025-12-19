import { supabase } from '../../../lib/supabase';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '../../../contexts/AuthContext';

interface AdAccount {
  id: string;
  platform: string;
  account_name: string;
  account_id: string;
}

export default function CreateCampaign() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);

  const [formData, setFormData] = useState({
    ad_account_id: '',
    platform: '',
    campaign_name: '',
    objective: 'CONVERSIONS',
    budget: '',
    budget_type: 'daily',
    start_date: '',
    end_date: ''
  });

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
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAdAccounts(data);
      }
    } catch (err) {
      console.error('Failed to load ad accounts');
    }
  };

  const handleSelectAccount = (accountId: string) => {
    const account = adAccounts.find(acc => acc.id === accountId);
    if (account) {
      setFormData({
        ...formData,
        ad_account_id: accountId,
        platform: account.platform
      });
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_CAMPAIGNS_API_URL || 'http://localhost:3002'}/campaigns`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          budget: parseFloat(formData.budget)
        })
      });

      if (response.ok) {
        router.push('/dashboard/campaigns');
      } else {
        alert('Failed to create campaign');
      }
    } catch (err) {
      alert('Failed to create campaign');
    } finally {
      setLoading(false);
    }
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
        <title>Create Campaign - Dashboard</title>
      </Head>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Create New Campaign</h1>
            <p className="text-gray-600 mt-2">Follow the steps to set up your campaign</p>
          </div>

          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center gap-4">
              {[1, 2, 3].map((num) => (
                <div key={num} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step >= num ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {num}
                  </div>
                  {num < 3 && (
                    <div className={`w-24 h-1 ${step > num ? 'bg-blue-600' : 'bg-gray-200'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Ad Account</h2>
                <p className="text-gray-600 mb-6">Choose which platform account to use</p>

                {adAccounts.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600 mb-4">No ad accounts connected</p>
                    <button
                      onClick={() => router.push('/dashboard/ad-accounts')}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                    >
                      Connect Ad Account
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {adAccounts.map(account => (
                      <button
                        key={account.id}
                        onClick={() => handleSelectAccount(account.id)}
                        className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition text-left"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-3xl">{platformIcons[account.platform]}</span>
                          <div>
                            <p className="font-medium text-gray-900">{account.account_name}</p>
                            <p className="text-sm text-gray-500">{account.platform} - {account.account_id}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Campaign Details</h2>
                <p className="text-gray-600 mb-6">Set up your campaign parameters</p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Campaign Name
                    </label>
                    <input
                      type="text"
                      value={formData.campaign_name}
                      onChange={(e) => setFormData({ ...formData, campaign_name: e.target.value })}
                      placeholder="e.g., Summer Sale 2024"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Campaign Objective
                    </label>
                    <select
                      value={formData.objective}
                      onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="BRAND_AWARENESS">Brand Awareness</option>
                      <option value="REACH">Reach</option>
                      <option value="TRAFFIC">Traffic</option>
                      <option value="ENGAGEMENT">Engagement</option>
                      <option value="CONVERSIONS">Conversions</option>
                      <option value="LEAD_GENERATION">Lead Generation</option>
                      <option value="SALES">Sales</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Budget Amount
                      </label>
                      <input
                        type="number"
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        placeholder="100.00"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Budget Type
                      </label>
                      <select
                        value={formData.budget_type}
                        onChange={(e) => setFormData({ ...formData, budget_type: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="daily">Daily</option>
                        <option value="lifetime">Lifetime</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      disabled={!formData.campaign_name || !formData.budget}
                      className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Schedule</h2>
                <p className="text-gray-600 mb-6">Set campaign start and end dates</p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">Campaign Summary</h3>
                    <div className="space-y-1 text-sm text-blue-800">
                      <p><span className="font-medium">Name:</span> {formData.campaign_name}</p>
                      <p><span className="font-medium">Platform:</span> {formData.platform}</p>
                      <p><span className="font-medium">Objective:</span> {formData.objective}</p>
                      <p><span className="font-medium">Budget:</span> ${formData.budget} / {formData.budget_type}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
                    >
                      {loading ? 'Creating...' : 'Create Campaign'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

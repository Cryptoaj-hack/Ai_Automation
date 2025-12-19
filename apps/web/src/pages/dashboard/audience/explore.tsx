import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

interface DemographicInsight {
  range: string;
  reach: number;
  cpc: number;
  ctr: number;
  performance: string;
}

interface InterestInsight {
  interest: string;
  reach: number;
  affinity: number;
  cpc: number;
}

export default function AudienceExplore() {
  const router = useRouter();
  const { platform = 'META' } = router.query;

  const [loading, setLoading] = useState(true);
  const [demographics, setDemographics] = useState<DemographicInsight[]>([]);
  const [interests, setInterests] = useState<InterestInsight[]>([]);
  const [estimatedReach, setEstimatedReach] = useState(0);
  const [avgCPC, setAvgCPC] = useState(0);
  const [opportunityScore, setOpportunityScore] = useState(0);

  useEffect(() => {
    exploreAudience();
  }, [platform]);

  const exploreAudience = async () => {
    setLoading(true);
    try {
      const workspaceId = localStorage.getItem('currentWorkspaceId');
      const response = await fetch(
        `/api/audience/explore?workspaceId=${workspaceId}&platform=${platform}`
      );
      const data = await response.json();

      setDemographics(data.demographics?.ageRanges || []);
      setInterests(data.interests || []);
      setEstimatedReach(data.estimatedReach || 0);
      setAvgCPC(data.avgCPC || 0);
      setOpportunityScore(data.opportunityScore || 0);
    } catch (error) {
      console.error('Failed to explore audience:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceColor = (performance: string) => {
    if (performance === 'HIGH') return 'bg-green-100 text-green-800';
    if (performance === 'MEDIUM') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Audience Exploration - {platform}
            </h1>
            <p className="text-gray-600">
              Real-time insights and discovery
            </p>
          </div>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            ← Back to Segments
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-500 mb-1">Estimated Reach</div>
            <div className="text-2xl font-bold text-gray-900">
              {(estimatedReach / 1000000).toFixed(1)}M
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-500 mb-1">Avg CPC</div>
            <div className="text-2xl font-bold text-gray-900">
              ${avgCPC.toFixed(2)}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-500 mb-1">Opportunity Score</div>
            <div className="text-2xl font-bold text-blue-600">
              {opportunityScore}/100
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-500 mb-1">Platform</div>
            <div className="text-2xl font-bold text-gray-900">{platform}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              📊 Age Demographics
            </h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : (
              <div className="space-y-3">
                {demographics.map((demo) => (
                  <div key={demo.range} className="border-b border-gray-100 pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        {demo.range}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${getPerformanceColor(
                          demo.performance
                        )}`}
                      >
                        {demo.performance}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Reach: </span>
                        <span className="font-medium text-gray-900">
                          {(demo.reach / 1000).toFixed(0)}K
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">CPC: </span>
                        <span className="font-medium text-gray-900">
                          ${demo.cpc.toFixed(2)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">CTR: </span>
                        <span className="font-medium text-gray-900">
                          {demo.ctr.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              🎯 Top Interests
            </h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : (
              <div className="space-y-3">
                {interests.map((interest) => (
                  <div key={interest.interest} className="border-b border-gray-100 pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        {interest.interest}
                      </span>
                      <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded font-medium">
                        Affinity: {interest.affinity}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Reach: </span>
                        <span className="font-medium text-gray-900">
                          {(interest.reach / 1000).toFixed(0)}K
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">CPC: </span>
                        <span className="font-medium text-gray-900">
                          ${interest.cpc.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                Ready to save this audience?
              </h3>
              <p className="text-sm text-gray-600">
                Save this segment to use in your campaigns
              </p>
            </div>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
              💾 Save Segment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

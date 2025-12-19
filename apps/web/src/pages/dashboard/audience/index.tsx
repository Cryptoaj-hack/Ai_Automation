import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

interface AudienceSegment {
  id: string;
  name: string;
  platform: string;
  estimated_reach: number;
  opportunity_score: number;
  saturation_level: string;
  avg_cpc: number;
  avg_ctr: number;
}

export default function AudienceExplorer() {
  const router = useRouter();
  const [segments, setSegments] = useState<AudienceSegment[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState('META');
  const [loading, setLoading] = useState(true);
  const [explorationMode, setExplorationMode] = useState(false);

  useEffect(() => {
    loadSegments();
  }, [selectedPlatform]);

  const loadSegments = async () => {
    setLoading(true);
    try {
      const workspaceId = localStorage.getItem('currentWorkspaceId');
      const response = await fetch(
        `/api/audience/segments?workspaceId=${workspaceId}&platform=${selectedPlatform}`
      );
      const data = await response.json();
      setSegments(data);
    } catch (error) {
      console.error('Failed to load segments:', error);
    } finally {
      setLoading(false);
    }
  };

  const startExploration = () => {
    setExplorationMode(true);
    router.push(`/dashboard/audience/explore?platform=${selectedPlatform}`);
  };

  const getOpportunityColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getSaturationColor = (level: string) => {
    if (level === 'LOW') return 'text-green-600';
    if (level === 'MEDIUM') return 'text-yellow-600';
    if (level === 'HIGH') return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Audience Explorer
          </h1>
          <p className="text-gray-600">
            Discover high-performing audiences with real-time insights
          </p>
        </div>

        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-4">
              {['META', 'GOOGLE', 'BING', 'LINKEDIN'].map((platform) => (
                <button
                  key={platform}
                  onClick={() => setSelectedPlatform(platform)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedPlatform === platform
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {platform}
                </button>
              ))}
            </div>

            <button
              onClick={startExploration}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              🔍 Start Exploration
            </button>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-sm text-blue-600 font-medium mb-1">
                Total Segments
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {segments.length}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-sm text-green-600 font-medium mb-1">
                High Opportunity
              </div>
              <div className="text-2xl font-bold text-green-900">
                {segments.filter((s) => s.opportunity_score >= 80).length}
              </div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-sm text-yellow-600 font-medium mb-1">
                Avg Opportunity Score
              </div>
              <div className="text-2xl font-bold text-yellow-900">
                {segments.length > 0
                  ? Math.round(
                      segments.reduce((acc, s) => acc + s.opportunity_score, 0) /
                        segments.length
                    )
                  : 0}
              </div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-sm text-purple-600 font-medium mb-1">
                Total Reach
              </div>
              <div className="text-2xl font-bold text-purple-900">
                {(
                  segments.reduce((acc, s) => acc + s.estimated_reach, 0) / 1000000
                ).toFixed(1)}
                M
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Saved Audience Segments
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">
              Loading segments...
            </div>
          ) : segments.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 mb-4">
                No segments found. Start exploring to discover audiences!
              </p>
              <button
                onClick={startExploration}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
              >
                Start Exploring
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Segment Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Platform
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Opportunity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estimated Reach
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Avg CPC
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Avg CTR
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Saturation
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {segments.map((segment) => (
                    <tr key={segment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {segment.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                          {segment.platform}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-bold rounded ${getOpportunityColor(
                            segment.opportunity_score
                          )}`}
                        >
                          {segment.opportunity_score}/100
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {(segment.estimated_reach / 1000).toFixed(0)}K
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        ${segment.avg_cpc?.toFixed(2) || '0.00'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {segment.avg_ctr?.toFixed(2) || '0.00'}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`text-sm font-medium ${getSaturationColor(
                            segment.saturation_level
                          )}`}
                        >
                          {segment.saturation_level || 'UNKNOWN'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() =>
                            router.push(`/dashboard/audience/${segment.id}`)
                          }
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

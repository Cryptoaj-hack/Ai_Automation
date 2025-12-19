import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useDashboardSync } from '../hooks/useDashboardSync';

interface DashboardSyncIndicatorProps {
  workspaceId: string;
  onUpdate?: (update: any) => void;
}

export default function DashboardSyncIndicator({
  workspaceId,
  onUpdate
}: DashboardSyncIndicatorProps) {
  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState<string>('');

  const { lastUpdate, isConnected } = useDashboardSync(workspaceId, (update) => {
    const eventMessages: Record<string, string> = {
      campaign_published: '✓ Campaign published successfully',
      campaign_paused: '✓ Campaign paused',
      campaign_optimized: '✓ Campaign optimized',
      budget_updated: '✓ Budget updated',
      creative_generated: '✓ Creatives generated',
      insight_generated: '✓ New AI insight available',
      automation_triggered: '✓ Automation rule executed',
      optimization_complete: '✓ AI optimization completed'
    };

    const message = eventMessages[update.event] || '✓ Dashboard updated';
    setNotification(message);
    setShowNotification(true);

    setTimeout(() => {
      setShowNotification(false);
    }, 5000);

    onUpdate?.(update);
  });

  return (
    <>
      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-md">
        {isConnected ? (
          <>
            <Wifi size={14} className="text-green-600" />
            <span className="text-xs text-slate-600">Live</span>
          </>
        ) : (
          <>
            <WifiOff size={14} className="text-slate-400" />
            <span className="text-xs text-slate-600">Offline</span>
          </>
        )}
      </div>

      {showNotification && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
          <div className="bg-green-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]">
            <div className="flex-1">
              <p className="font-medium">{notification}</p>
              {lastUpdate && lastUpdate.data && (
                <p className="text-xs text-green-100 mt-1">
                  {new Date(lastUpdate.timestamp).toLocaleTimeString()}
                </p>
              )}
            </div>
            <button
              onClick={() => setShowNotification(false)}
              className="text-green-100 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}

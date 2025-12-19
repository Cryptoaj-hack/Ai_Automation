import { useEffect, useCallback, useState } from 'react';

interface DashboardUpdate {
  workspace_id: string;
  event: string;
  data: any;
  timestamp: string;
}

export function useDashboardSync(workspaceId: string, onUpdate?: (update: DashboardUpdate) => void) {
  const [lastUpdate, setLastUpdate] = useState<DashboardUpdate | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const handleUpdate = useCallback((update: DashboardUpdate) => {
    if (update.workspace_id === workspaceId) {
      setLastUpdate(update);
      onUpdate?.(update);
    }
  }, [workspaceId, onUpdate]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).dashboardUpdateCallback = handleUpdate;
      setIsConnected(true);
    }

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/ai-insights/latest?workspace_id=${workspaceId}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.timestamp !== lastUpdate?.timestamp) {
            handleUpdate({
              workspace_id: workspaceId,
              event: 'insight_update',
              data,
              timestamp: data.timestamp
            });
          }
        }
      } catch (error) {
        console.error('Error polling for updates:', error);
      }
    }, 30000);

    return () => {
      clearInterval(pollInterval);
      if (typeof window !== 'undefined') {
        delete (window as any).dashboardUpdateCallback;
      }
      setIsConnected(false);
    };
  }, [workspaceId, handleUpdate, lastUpdate]);

  return {
    lastUpdate,
    isConnected
  };
}

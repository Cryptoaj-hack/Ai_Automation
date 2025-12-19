import { NextApiRequest, NextApiResponse } from 'next';

const clients = new Map<string, Set<any>>();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workspace_id, event, data, timestamp } = req.body;

    if (!workspace_id || !event) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (typeof window !== 'undefined' && (window as any).dashboardUpdateCallback) {
      (window as any).dashboardUpdateCallback({
        workspace_id,
        event,
        data,
        timestamp
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Broadcast queued'
    });
  } catch (error) {
    console.error('Error broadcasting update:', error);
    return res.status(500).json({ error: 'Failed to broadcast update' });
  }
}

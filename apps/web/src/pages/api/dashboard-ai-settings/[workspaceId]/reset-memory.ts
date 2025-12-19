import { NextApiRequest, NextApiResponse } from 'next';

const REPORTING_SERVICE_URL = process.env.REPORTING_SERVICE_URL || 'http://reporting-service:3006';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { workspaceId } = req.query;

  if (!workspaceId || typeof workspaceId !== 'string') {
    return res.status(400).json({ error: 'Invalid workspace ID' });
  }

  try {
    const response = await fetch(
      `${REPORTING_SERVICE_URL}/dashboard-ai-settings/${workspaceId}/reset-memory`,
      {
        method: 'POST',
        headers: {
          'Authorization': req.headers.authorization || ''
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Service responded with status: ${response.status}`);
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Error resetting memory:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

import { NextApiRequest, NextApiResponse } from 'next';

const REPORTING_SERVICE_URL = process.env.REPORTING_SERVICE_URL || 'http://reporting-service:3006';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { workspaceId } = req.query;

  if (!workspaceId || typeof workspaceId !== 'string') {
    return res.status(400).json({ error: 'Invalid workspace ID' });
  }

  try {
    if (req.method === 'GET') {
      const response = await fetch(
        `${REPORTING_SERVICE_URL}/dashboard-ai-settings/${workspaceId}`,
        {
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
    }

    if (req.method === 'PUT') {
      const response = await fetch(
        `${REPORTING_SERVICE_URL}/dashboard-ai-settings/${workspaceId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': req.headers.authorization || ''
          },
          body: JSON.stringify(req.body)
        }
      );

      if (!response.ok) {
        throw new Error(`Service responded with status: ${response.status}`);
      }

      const data = await response.json();
      return res.status(200).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error in dashboard-ai-settings API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

import { NextApiRequest, NextApiResponse } from 'next';

const REPORTING_SERVICE_URL = process.env.REPORTING_SERVICE_URL || 'http://reporting-service:3006';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workspace_id, limit } = req.query;

    const url = new URL(`${REPORTING_SERVICE_URL}/ai-insights/feed`);
    if (workspace_id) url.searchParams.append('workspace_id', workspace_id as string);
    if (limit) url.searchParams.append('limit', limit as string);

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': req.headers.authorization || ''
      }
    });

    if (!response.ok) {
      throw new Error(`Service responded with status: ${response.status}`);
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching insights feed:', error);
    return res.status(500).json({ error: 'Failed to fetch insights' });
  }
}

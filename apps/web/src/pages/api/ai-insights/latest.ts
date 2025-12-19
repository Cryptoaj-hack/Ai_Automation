import { NextApiRequest, NextApiResponse } from 'next';

const REPORTING_SERVICE_URL = process.env.REPORTING_SERVICE_URL || 'http://reporting-service:3006';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workspace_id } = req.query;

    if (!workspace_id) {
      return res.status(400).json({ error: 'workspace_id is required' });
    }

    const response = await fetch(
      `${REPORTING_SERVICE_URL}/ai-insights/latest?workspace_id=${workspace_id}`,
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
  } catch (error) {
    console.error('Error fetching latest insight:', error);
    return res.status(500).json({ error: 'Failed to fetch latest insight' });
  }
}

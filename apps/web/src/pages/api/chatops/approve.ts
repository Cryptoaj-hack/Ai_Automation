import type { NextApiRequest, NextApiResponse } from 'next';

const CHATOPS_SERVICE_URL = process.env.CHATOPS_SERVICE_URL || 'http://chatops-brain-service:3009';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const response = await fetch(`${CHATOPS_SERVICE_URL}/chatops/v1/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization || ''
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();

    res.status(response.status).json(data);
  } catch (error) {
    console.error('ChatOps approve error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

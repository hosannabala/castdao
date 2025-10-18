import type { NextApiRequest, NextApiResponse } from 'next';
import { validateFrameSignature } from '@/lib/frames';
import { supabase } from '@/lib/supabase-client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Validate the frame signature
    const { isValid, message } = await validateFrameSignature(req);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid frame signature' });
    }

    const { buttonIndex = 1 } = message;
    
    // Handle different button actions
    let imageType = 'explorer-analytics';
    let redirectUrl = '';
    
    switch (buttonIndex) {
      case 1: // Sentiment Analysis
        imageType = 'explorer-analytics-sentiment';
        break;
      case 2: // Badge Distribution
        imageType = 'explorer-analytics-badges';
        break;
      case 3: // Back to Explorer
        redirectUrl = '/explorer';
        break;
      default:
        imageType = 'explorer-analytics';
    }

    // If there's a redirect URL, use it
    if (redirectUrl) {
      return res.status(302).setHeader('Location', `${process.env.NEXT_PUBLIC_HOST}${redirectUrl}`).end();
    }

    // Otherwise, return a new frame
    return res.status(200).json({
      image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=${imageType}`,
      buttons: [
        { text: 'Sentiment Analysis' },
        { text: 'Badge Distribution' },
        { text: 'Back to Explorer' }
      ],
      post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/explorer-analytics`
    });
  } catch (error) {
    console.error('Error in explorer-analytics frame:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
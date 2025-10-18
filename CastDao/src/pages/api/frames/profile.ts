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

    const { buttonIndex = 1, fid } = message;
    
    // Handle different button actions
    switch (buttonIndex) {
      case 1: // View Achievements
        return res.status(200).json({
          image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=profile-achievements&fid=${fid}`,
          buttons: [
            { text: 'Back to Profile' },
            { text: 'View DAOs' },
            { text: 'Back to Home' }
          ],
          post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/profile`
        });
        
      case 2: // View DAOs
        return res.status(200).json({
          image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=profile-daos&fid=${fid}`,
          buttons: [
            { text: 'View Achievements' },
            { text: 'Back to Profile' },
            { text: 'Back to Home' }
          ],
          post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/profile`
        });
        
      case 3: // Back to Home
        return res.status(302).setHeader('Location', `${process.env.NEXT_PUBLIC_HOST}`).end();
        
      default:
        // Default profile view
        return res.status(200).json({
          image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=profile&fid=${fid}`,
          buttons: [
            { text: 'View Achievements' },
            { text: 'View DAOs' },
            { text: 'Back to Home' }
          ],
          post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/profile`
        });
    }
  } catch (error) {
    console.error('Error in profile frame:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
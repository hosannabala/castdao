import { NextApiRequest, NextApiResponse } from 'next';
import { validateFrameSignature } from '@/lib/frames';
import { supabase } from '@/lib/supabase';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Validate frame signature
    const { isValid, message } = await validateFrameSignature(req);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid frame signature' });
    }

    const { buttonIndex = 1 } = message;
    const host = process.env.NEXT_PUBLIC_HOST;

    // Handle different button actions
    switch (buttonIndex) {
      case 1: // Trending DAOs
        // Get trending DAOs by most votes
        const { data: trendingDAOs, error: trendingError } = await supabase
          .from('daos')
          .select('id, name, total_votes')
          .order('total_votes', { ascending: false })
          .limit(5);

        if (trendingError) {
          throw trendingError;
        }

        // Format trending DAOs for display
        const trendingList = trendingDAOs.map((dao, index) => 
          `${index + 1}. ${dao.name} (${dao.total_votes} votes)`
        ).join('\n');

        return res.status(200).json({
          image: `${host}/api/og?type=explorer-trending`,
          buttons: [
            { text: 'Top Voters' },
            { text: 'Active Proposals' },
            { text: 'View Full Explorer' },
            { text: 'Back to Home' }
          ],
          post_url: `${host}/api/frames/explorer`
        });

      case 2: // Top Voters
        // Get top voters by reputation
        const { data: topVoters, error: votersError } = await supabase
          .from('user_stats')
          .select('fid, total_points, badge_level')
          .order('total_points', { ascending: false })
          .limit(5);

        if (votersError) {
          throw votersError;
        }

        return res.status(200).json({
          image: `${host}/api/og?type=explorer-voters`,
          buttons: [
            { text: 'Trending DAOs' },
            { text: 'Active Proposals' },
            { text: 'View Full Explorer' },
            { text: 'Back to Home' }
          ],
          post_url: `${host}/api/frames/explorer`
        });

      case 3: // Active Proposals
        // Get most active proposals
        const { data: activeProposals, error: proposalsError } = await supabase
          .from('proposals')
          .select('id, title, participation_count, daos(name)')
          .order('participation_count', { ascending: false })
          .limit(5);

        if (proposalsError) {
          throw proposalsError;
        }

        return res.status(200).json({
          image: `${host}/api/og?type=explorer-proposals`,
          buttons: [
            { text: 'Trending DAOs' },
            { text: 'Top Voters' },
            { text: 'View Full Explorer' },
            { text: 'Back to Home' }
          ],
          post_url: `${host}/api/frames/explorer`
        });

      case 4: // View Full Explorer or Analytics
        if (req.url?.includes('explorer-analytics')) {
          // If we're already on analytics, go back to main explorer
          return res.status(200).json({
            image: `${host}/api/og?type=explorer`,
            buttons: [
              { text: 'Trending DAOs' },
              { text: 'Top Voters' },
              { text: 'Active Proposals' },
              { text: 'Back to Home' }
            ],
            post_url: `${host}/api/frames/explorer`
          });
        } else {
          // If on main explorer, go to full web view
          return res.status(200).json({
            image: `${host}/api/og?type=explorer-web`,
            buttons: [
              { text: 'Open Explorer' },
              { text: 'Back to Home' }
            ],
            post_url: `${host}/api/frames/explorer`,
            action: `${host}/explorer`
          });
        }

      default: // Back to Home
        return res.status(200).json({
          image: `${host}/api/og?type=home`,
          buttons: [
            { text: 'Create DAO' },
            { text: 'Explore DAOs' },
            { text: 'My Profile' }
          ],
          post_url: `${host}/api/frames/home`
        });
    }
  } catch (error) {
    console.error('Error in explorer frame:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
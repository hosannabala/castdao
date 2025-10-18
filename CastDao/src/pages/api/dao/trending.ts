import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get trending DAOs by most votes
    const { data: trendingByVotes, error: votesError } = await supabase
      .from('daos')
      .select('id, name, description, logo_url, created_at, proposals(count)')
      .order('total_votes', { ascending: false })
      .limit(10);

    if (votesError) {
      throw votesError;
    }

    // Get trending DAOs by most proposals
    const { data: trendingByProposals, error: proposalsError } = await supabase
      .from('daos')
      .select('id, name, description, logo_url, created_at, proposals(count)')
      .order('total_proposals', { ascending: false })
      .limit(10);

    if (proposalsError) {
      throw proposalsError;
    }

    // Get top voters by reputation score
    const { data: topVoters, error: votersError } = await supabase
      .from('user_stats')
      .select('fid, total_points, badge_level, votes_cast, proposals_created')
      .order('total_points', { ascending: false })
      .limit(10);

    if (votersError) {
      throw votersError;
    }

    // Get most active proposals by participation count
    const { data: activeProposals, error: proposalsActiveError } = await supabase
      .from('proposals')
      .select('id, title, dao_id, daos(name), participation_count, created_at, voting_ends_at')
      .order('participation_count', { ascending: false })
      .limit(10);

    if (proposalsActiveError) {
      throw proposalsActiveError;
    }

    return res.status(200).json({
      trendingByVotes,
      trendingByProposals,
      topVoters,
      activeProposals
    });
  } catch (error) {
    console.error('Error fetching trending data:', error);
    return res.status(500).json({ error: 'Failed to fetch trending data' });
  }
}
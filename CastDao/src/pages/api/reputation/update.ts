import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

type ReputationAction = 'create_proposal' | 'cast_vote' | 'proposal_passed';

const POINTS = {
  create_proposal: 5,
  cast_vote: 2,
  proposal_passed: 10
};

const BADGE_THRESHOLDS = {
  Bronze: 0,
  Silver: 50,
  Gold: 150,
  Diamond: 300
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { fid, dao_id, action } = req.body;

    if (!fid || !dao_id || !action) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['create_proposal', 'cast_vote', 'proposal_passed'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    // Get current user stats or create if not exists
    const { data: existingStats, error: fetchError } = await supabase
      .from('user_stats')
      .select('*')
      .eq('fid', fid)
      .eq('dao_id', dao_id)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "no rows returned"
      return res.status(500).json({ error: 'Failed to fetch user stats' });
    }

    const today = new Date().toISOString().split('T')[0];
    const pointsToAdd = POINTS[action as ReputationAction];
    
    let newStats;
    
    if (!existingStats) {
      // Create new user stats
      const initialStats = {
        fid,
        dao_id,
        proposals_created: action === 'create_proposal' ? 1 : 0,
        votes_cast: action === 'cast_vote' ? 1 : 0,
        proposals_passed: action === 'proposal_passed' ? 1 : 0,
        total_points: pointsToAdd,
        badge_level: 'Bronze',
        streak_days: 1,
        last_activity_date: today
      };

      const { data, error } = await supabase
        .from('user_stats')
        .insert(initialStats)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: 'Failed to create user stats' });
      }

      newStats = data;
    } else {
      // Update existing user stats
      const updates: any = {
        total_points: existingStats.total_points + pointsToAdd,
        updated_at: new Date().toISOString()
      };

      // Update specific counters based on action
      if (action === 'create_proposal') {
        updates.proposals_created = existingStats.proposals_created + 1;
      } else if (action === 'cast_vote') {
        updates.votes_cast = existingStats.votes_cast + 1;
      } else if (action === 'proposal_passed') {
        updates.proposals_passed = existingStats.proposals_passed + 1;
      }

      // Update streak
      const lastActivityDate = existingStats.last_activity_date;
      if (lastActivityDate) {
        const lastDate = new Date(lastActivityDate);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) {
          // Activity on consecutive days
          updates.streak_days = existingStats.streak_days + 1;
        } else if (lastDate.toISOString().split('T')[0] !== today) {
          // Activity not on consecutive days and not today
          updates.streak_days = 1;
        }
      }
      
      updates.last_activity_date = today;

      // Determine badge level based on total points
      const newTotalPoints = updates.total_points;
      if (newTotalPoints >= BADGE_THRESHOLDS.Diamond) {
        updates.badge_level = 'Diamond';
      } else if (newTotalPoints >= BADGE_THRESHOLDS.Gold) {
        updates.badge_level = 'Gold';
      } else if (newTotalPoints >= BADGE_THRESHOLDS.Silver) {
        updates.badge_level = 'Silver';
      }

      const { data, error } = await supabase
        .from('user_stats')
        .update(updates)
        .eq('id', existingStats.id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: 'Failed to update user stats' });
      }

      newStats = data;
      
      // Check for badge level up
      if (newStats.badge_level !== existingStats.badge_level) {
        // Create achievement for badge level up
        await supabase.from('achievements').insert({
          fid,
          title: `Reached ${newStats.badge_level} Badge`,
          description: `You've earned the ${newStats.badge_level} badge by accumulating ${newStats.total_points} reputation points!`,
          icon: getBadgeIcon(newStats.badge_level)
        });
      }
    }

    return res.status(200).json({ 
      success: true, 
      data: newStats,
      points_added: pointsToAdd
    });
  } catch (error) {
    console.error('Error updating reputation:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

function getBadgeIcon(badgeLevel: string): string {
  switch (badgeLevel) {
    case 'Bronze': return '🥉';
    case 'Silver': return '🥈';
    case 'Gold': return '🥇';
    case 'Diamond': return '💎';
    default: return '🏅';
  }
}
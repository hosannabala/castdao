import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const { proposal_id } = req.query;
    
    if (!proposal_id) {
      return res.status(400).json({ error: 'Proposal ID is required' });
    }
    
    try {
      // Get discussions for a proposal
      const { data: discussions, error } = await supabase
        .from('discussions')
        .select('*, user:fid(username, avatar_url)')
        .eq('proposal_id', proposal_id)
        .order('created_at', { ascending: true });
        
      if (error) throw error;
      
      return res.status(200).json({ discussions });
    } catch (error) {
      console.error('Error fetching discussions:', error);
      return res.status(500).json({ error: 'Failed to fetch discussions' });
    }
  } else if (req.method === 'POST') {
    const { proposal_id, fid, content, parent_id } = req.body;
    
    if (!proposal_id || !fid || !content) {
      return res.status(400).json({ error: 'Proposal ID, FID, and content are required' });
    }
    
    try {
      // Create new discussion
      const { data: discussion, error } = await supabase
        .from('discussions')
        .insert([
          { 
            proposal_id, 
            fid, 
            content, 
            parent_id: parent_id || null,
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();
        
      if (error) throw error;
      
      // Update user stats (add points for participation)
      await updateUserStats(fid);
      
      return res.status(201).json({ 
        discussion,
        message: 'Comment added successfully'
      });
    } catch (error) {
      console.error('Error creating discussion:', error);
      return res.status(500).json({ error: 'Failed to create discussion' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Helper function to update user stats after adding a comment
async function updateUserStats(fid: string | number) {
  try {
    // Get current user stats
    const { data: userStats } = await supabase
      .from('user_stats')
      .select('*')
      .eq('fid', fid)
      .single();
      
    if (!userStats) {
      // Create user stats if they don't exist
      await supabase
        .from('user_stats')
        .insert([{ fid, total_points: 2 }]); // Award 2 points for a comment
    } else {
      // Update existing user stats
      await supabase
        .from('user_stats')
        .update({ 
          total_points: userStats.total_points + 2,
          // Update badge level based on new total
          badge_level: getBadgeLevel(userStats.total_points + 2)
        })
        .eq('fid', fid);
    }
    
    // Update streak
    await updateStreak(fid);
  } catch (error) {
    console.error('Error updating user stats:', error);
  }
}

// Helper function to determine badge level based on points
function getBadgeLevel(points: number): string {
  if (points >= 500) return 'Diamond';
  if (points >= 200) return 'Gold';
  if (points >= 100) return 'Silver';
  return 'Bronze';
}

// Helper function to update user streak
async function updateStreak(fid: string | number) {
  try {
    // Get current user stats
    const { data: userStats } = await supabase
      .from('user_stats')
      .select('current_streak, longest_streak, last_activity_date')
      .eq('fid', fid)
      .single();
    
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    let currentStreak = 1;
    let longestStreak = 1;
    
    if (userStats) {
      const lastActivityDate = userStats.last_activity_date ? 
        new Date(userStats.last_activity_date).toISOString().split('T')[0] : null;
      
      // If last activity was yesterday, increment streak
      if (lastActivityDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (lastActivityDate === yesterdayStr) {
          currentStreak = (userStats.current_streak || 0) + 1;
        } else if (lastActivityDate === today) {
          // Already logged activity today, maintain current streak
          currentStreak = userStats.current_streak || 1;
        } else {
          // Streak broken, reset to 1
          currentStreak = 1;
        }
      }
      
      // Update longest streak if current streak is longer
      longestStreak = Math.max(currentStreak, userStats.longest_streak || 0);
      
      // Update user stats
      await supabase
        .from('user_stats')
        .update({ 
          current_streak: currentStreak,
          longest_streak: longestStreak,
          last_activity_date: new Date().toISOString()
        })
        .eq('fid', fid);
    } else {
      // Create new user stats entry
      await supabase
        .from('user_stats')
        .insert([{ 
          fid, 
          current_streak: 1,
          longest_streak: 1,
          last_activity_date: new Date().toISOString(),
          total_points: 0
        }]);
    }
  } catch (error) {
    console.error('Error updating streak:', error);
  }
}
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const { fid } = req.query;
    
    if (!fid) {
      return res.status(400).json({ error: 'FID is required' });
    }
    
    try {
      // Get user achievements
      const { data: achievements, error } = await supabase
        .from('achievements')
        .select('*')
        .eq('fid', fid)
        .order('earned_at', { ascending: false });
        
      if (error) throw error;
      
      return res.status(200).json({ achievements });
    } catch (error) {
      console.error('Error fetching achievements:', error);
      return res.status(500).json({ error: 'Failed to fetch achievements' });
    }
  } else if (req.method === 'POST') {
    const { fid, title, icon } = req.body;
    
    if (!fid || !title || !icon) {
      return res.status(400).json({ error: 'FID, title, and icon are required' });
    }
    
    try {
      // Check if achievement already exists
      const { data: existingAchievement } = await supabase
        .from('achievements')
        .select('*')
        .eq('fid', fid)
        .eq('title', title)
        .single();
        
      if (existingAchievement) {
        return res.status(200).json({ achievement: existingAchievement, message: 'Achievement already earned' });
      }
      
      // Create new achievement
      const { data: achievement, error } = await supabase
        .from('achievements')
        .insert([
          { fid, title, icon, earned_at: new Date().toISOString() }
        ])
        .select()
        .single();
        
      if (error) throw error;
      
      // Update user stats
      await updateUserStats(fid);
      
      return res.status(201).json({ 
        achievement,
        message: 'Achievement earned!',
        confetti: true // Signal to frontend to show confetti
      });
    } catch (error) {
      console.error('Error creating achievement:', error);
      return res.status(500).json({ error: 'Failed to create achievement' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Helper function to update user stats after earning an achievement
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
        .insert([{ fid, total_points: 10 }]); // Award 10 points for an achievement
    } else {
      // Update existing user stats
      await supabase
        .from('user_stats')
        .update({ 
          total_points: userStats.total_points + 10,
          // Update badge level based on new total
          badge_level: getBadgeLevel(userStats.total_points + 10)
        })
        .eq('fid', fid);
    }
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
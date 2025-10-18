import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const { fid } = req.query;
    
    if (!fid) {
      return res.status(400).json({ error: 'FID is required' });
    }
    
    try {
      // Get user stats which includes streak information
      const { data: userStats, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('fid', fid)
        .single();
        
      if (error) throw error;
      
      // If no user stats found, return default values
      if (!userStats) {
        return res.status(200).json({ 
          current_streak: 0,
          longest_streak: 0,
          last_activity_date: null
        });
      }
      
      return res.status(200).json({ 
        current_streak: userStats.current_streak || 0,
        longest_streak: userStats.longest_streak || 0,
        last_activity_date: userStats.last_activity_date
      });
    } catch (error) {
      console.error('Error fetching streak data:', error);
      return res.status(500).json({ error: 'Failed to fetch streak data' });
    }
  } else if (req.method === 'POST') {
    const { fid } = req.body;
    
    if (!fid) {
      return res.status(400).json({ error: 'FID is required' });
    }
    
    try {
      // Get current user stats
      const { data: userStats } = await supabase
        .from('user_stats')
        .select('*')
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
        const { error } = await supabase
          .from('user_stats')
          .update({ 
            current_streak: currentStreak,
            longest_streak: longestStreak,
            last_activity_date: new Date().toISOString()
          })
          .eq('fid', fid);
          
        if (error) throw error;
      } else {
        // Create new user stats entry
        const { error } = await supabase
          .from('user_stats')
          .insert([{ 
            fid, 
            current_streak: 1,
            longest_streak: 1,
            last_activity_date: new Date().toISOString(),
            total_points: 0
          }]);
          
        if (error) throw error;
      }
      
      // Check for streak achievements
      if (currentStreak === 7) {
        await createAchievement(fid, 'Week Streak', '🔥');
      } else if (currentStreak === 30) {
        await createAchievement(fid, 'Month Streak', '🔥🔥');
      }
      
      return res.status(200).json({ 
        current_streak: currentStreak,
        longest_streak: longestStreak,
        message: 'Streak updated successfully'
      });
    } catch (error) {
      console.error('Error updating streak:', error);
      return res.status(500).json({ error: 'Failed to update streak' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Helper function to create an achievement
async function createAchievement(fid: string | number, title: string, icon: string) {
  try {
    // Check if achievement already exists
    const { data: existingAchievement } = await supabase
      .from('achievements')
      .select('*')
      .eq('fid', fid)
      .eq('title', title)
      .single();
      
    if (existingAchievement) return;
    
    // Create new achievement
    await supabase
      .from('achievements')
      .insert([
        { fid, title, icon, earned_at: new Date().toISOString() }
      ]);
      
    // Update user stats (add points for achievement)
    const { data: userStats } = await supabase
      .from('user_stats')
      .select('total_points')
      .eq('fid', fid)
      .single();
      
    if (userStats) {
      await supabase
        .from('user_stats')
        .update({ 
          total_points: userStats.total_points + 20 // 20 points for streak achievements
        })
        .eq('fid', fid);
    }
  } catch (error) {
    console.error('Error creating streak achievement:', error);
  }
}
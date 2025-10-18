import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase-client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const { fid } = req.query;
    
    if (!fid) {
      return res.status(400).json({ error: 'FID is required' });
    }
    
    try {
      // Get user stats
      const { data: stats, error } = await supabase
        .from('user_stats')
        .select('*')
        .eq('fid', fid)
        .single();
        
      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned" error
        throw error;
      }
      
      // If no stats found, return default values
      if (!stats) {
        return res.status(200).json({ 
          stats: {
            fid,
            total_points: 0,
            badge_level: 'Bronze',
            current_streak: 0,
            longest_streak: 0,
            proposals_created: 0,
            votes_cast: 0
          }
        });
      }
      
      // Get additional stats from other tables
      const [proposalsResult, votesResult] = await Promise.all([
        supabase
          .from('proposals')
          .select('id')
          .eq('creator_fid', fid)
          .count(),
        supabase
          .from('votes')
          .select('id')
          .eq('voter_fid', fid)
          .count()
      ]);
      
      // Combine all stats
      const enrichedStats = {
        ...stats,
        proposals_created: proposalsResult.count || 0,
        votes_cast: votesResult.count || 0
      };
      
      return res.status(200).json({ stats: enrichedStats });
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return res.status(500).json({ error: 'Failed to fetch user stats' });
    }
  } else if (req.method === 'POST') {
    // This endpoint is for updating specific user stats fields
    const { fid, field, value } = req.body;
    
    if (!fid || !field) {
      return res.status(400).json({ error: 'FID and field are required' });
    }
    
    try {
      // Check if user stats exist
      const { data: existingStats } = await supabase
        .from('user_stats')
        .select('*')
        .eq('fid', fid)
        .single();
      
      if (!existingStats) {
        // Create new user stats with default values
        const defaultStats = {
          fid,
          total_points: 0,
          badge_level: 'Bronze',
          current_streak: 0,
          longest_streak: 0,
          last_activity_date: null
        };
        
        // Set the specific field
        defaultStats[field] = value;
        
        const { data: newStats, error } = await supabase
          .from('user_stats')
          .insert([defaultStats])
          .select()
          .single();
          
        if (error) throw error;
        
        return res.status(201).json({ stats: newStats });
      } else {
        // Update existing stats
        const updateData = { [field]: value };
        
        // If updating points, also update badge level
        if (field === 'total_points') {
          updateData.badge_level = getBadgeLevel(value);
        }
        
        const { data: updatedStats, error } = await supabase
          .from('user_stats')
          .update(updateData)
          .eq('fid', fid)
          .select()
          .single();
          
        if (error) throw error;
        
        return res.status(200).json({ stats: updatedStats });
      }
    } catch (error) {
      console.error('Error updating user stats:', error);
      return res.status(500).json({ error: 'Failed to update user stats' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Helper function to determine badge level based on points
function getBadgeLevel(points: number): string {
  if (points >= 500) return 'Diamond';
  if (points >= 200) return 'Gold';
  if (points >= 100) return 'Silver';
  return 'Bronze';
}
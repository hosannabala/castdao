import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    // Add a new reaction
    try {
      const { proposal_id, voter_fid, reaction_type } = req.body;

      if (!proposal_id || !voter_fid || !reaction_type) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (!['🔥', '💡', '💀'].includes(reaction_type)) {
        return res.status(400).json({ error: 'Invalid reaction type' });
      }

      // Check if proposal exists and is in sentiment mode
      const { data: proposal, error: proposalError } = await supabase
        .from('proposals')
        .select('*')
        .eq('id', proposal_id)
        .single();

      if (proposalError) {
        return res.status(404).json({ error: 'Proposal not found' });
      }

      if (proposal.voting_mode !== 'sentiment') {
        return res.status(400).json({ error: 'This proposal does not support sentiment voting' });
      }

      // Check if voting period is active
      const now = new Date();
      const expiresAt = new Date(proposal.expires_at);
      
      if (now > expiresAt) {
        return res.status(400).json({ error: 'Voting period has ended' });
      }

      // Check if user has already reacted
      const { data: existingReaction, error: reactionError } = await supabase
        .from('reactions')
        .select('*')
        .eq('proposal_id', proposal_id)
        .eq('voter_fid', voter_fid)
        .single();

      if (existingReaction) {
        // Update existing reaction
        const { data, error } = await supabase
          .from('reactions')
          .update({ reaction_type })
          .eq('id', existingReaction.id)
          .select();

        if (error) {
          return res.status(500).json({ error: 'Failed to update reaction' });
        }

        // Update user reputation for voting if not already counted
        await fetch('/api/reputation/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fid: voter_fid,
            dao_id: proposal.dao_id,
            action: 'cast_vote'
          })
        });

        return res.status(200).json({ success: true, data });
      } else {
        // Create new reaction
        const { data, error } = await supabase
          .from('reactions')
          .insert({
            proposal_id,
            voter_fid,
            reaction_type
          })
          .select();

        if (error) {
          return res.status(500).json({ error: 'Failed to add reaction' });
        }

        // Update participation count
        await supabase
          .from('proposals')
          .update({ participation_count: proposal.participation_count + 1 })
          .eq('id', proposal_id);

        // Update user reputation for voting
        await fetch('/api/reputation/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fid: voter_fid,
            dao_id: proposal.dao_id,
            action: 'cast_vote'
          })
        });

        return res.status(201).json({ success: true, data });
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else if (req.method === 'GET') {
    // Get reactions for a proposal
    try {
      const { proposal_id } = req.query;

      if (!proposal_id) {
        return res.status(400).json({ error: 'Missing proposal_id' });
      }

      const { data, error } = await supabase
        .from('reactions')
        .select('*')
        .eq('proposal_id', proposal_id);

      if (error) {
        return res.status(500).json({ error: 'Failed to fetch reactions' });
      }

      // Calculate sentiment breakdown
      const sentimentCounts = {
        '🔥': 0,
        '💡': 0,
        '💀': 0
      };

      data.forEach((reaction) => {
        sentimentCounts[reaction.reaction_type as keyof typeof sentimentCounts]++;
      });

      const totalReactions = data.length;
      const sentimentPercentages = {
        '🔥': totalReactions > 0 ? Math.round((sentimentCounts['🔥'] / totalReactions) * 100) : 0,
        '💡': totalReactions > 0 ? Math.round((sentimentCounts['💡'] / totalReactions) * 100) : 0,
        '💀': totalReactions > 0 ? Math.round((sentimentCounts['💀'] / totalReactions) * 100) : 0
      };

      return res.status(200).json({
        success: true,
        data,
        counts: sentimentCounts,
        percentages: sentimentPercentages,
        total: totalReactions
      });
    } catch (error) {
      console.error('Error fetching reactions:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
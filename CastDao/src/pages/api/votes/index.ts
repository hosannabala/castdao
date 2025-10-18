import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    // Cast a vote
    const { proposal_id, voter_fid, choice } = req.body;
    
    if (!proposal_id || !voter_fid || !choice) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (choice !== 'yes' && choice !== 'no') {
      return res.status(400).json({ error: 'Choice must be "yes" or "no"' });
    }

    try {
      // Start a transaction
      const { data: proposal, error: proposalError } = await supabase
        .from('proposals')
        .select('*')
        .eq('id', proposal_id)
        .single();

      if (proposalError) throw proposalError;
      
      // Check if proposal exists and is still active
      if (!proposal) {
        return res.status(404).json({ error: 'Proposal not found' });
      }
      
      if (new Date(proposal.expires_at) < new Date()) {
        return res.status(400).json({ error: 'Voting period has ended' });
      }

      // Check if user has already voted
      const { data: existingVote, error: voteCheckError } = await supabase
        .from('votes')
        .select('*')
        .eq('proposal_id', proposal_id)
        .eq('voter_fid', voter_fid)
        .single();

      if (voteCheckError && voteCheckError.code !== 'PGRST116') {
        throw voteCheckError;
      }

      if (existingVote) {
        return res.status(400).json({ error: 'You have already voted on this proposal' });
      }

      // Insert the vote
      const { data: vote, error: voteError } = await supabase
        .from('votes')
        .insert({
          proposal_id,
          voter_fid,
          choice,
        })
        .select()
        .single();

      if (voteError) throw voteError;

      // Update the vote count on the proposal
      const voteField = choice === 'yes' ? 'yes_votes' : 'no_votes';
      const { error: updateError } = await supabase
        .from('proposals')
        .update({ [voteField]: proposal[voteField] + 1 })
        .eq('id', proposal_id);

      if (updateError) throw updateError;

      return res.status(201).json(vote);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  } else if (req.method === 'GET') {
    // Get votes for a proposal
    const { proposal_id } = req.query;
    
    if (!proposal_id) {
      return res.status(400).json({ error: 'Missing proposal_id parameter' });
    }
    
    try {
      const { data, error } = await supabase
        .from('votes')
        .select('*')
        .eq('proposal_id', proposal_id);

      if (error) throw error;

      return res.status(200).json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
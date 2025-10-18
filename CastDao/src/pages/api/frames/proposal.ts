import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';
import { validateFrameSignature } from '@/lib/frames';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';

  try {
    // Validate the frame signature
    const trustedData = req.body?.trustedData?.messageBytes 
      ? JSON.parse(Buffer.from(req.body.trustedData.messageBytes, 'base64').toString())
      : null;
    
    const { isValid, fid } = validateFrameSignature(trustedData);
    
    if (!isValid || !fid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Get the action type from the button index
    const buttonIndex = req.body?.untrustedData?.buttonIndex;
    const proposalId = req.query.id as string;
    
    if (!proposalId) {
      return res.status(400).json({ error: 'Missing proposal ID' });
    }

    // Get the proposal
    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', proposalId)
      .single();

    if (proposalError) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${hostUrl}/api/og?type=error&message=Proposal not found" />
            <meta property="fc:frame:button:1" content="Back to Home" />
            <meta property="fc:frame:button:1:action" content="post_redirect" />
            <meta property="fc:frame:button:1:target" content="${hostUrl}" />
            <meta property="og:title" content="Proposal Not Found" />
          </head>
          <body>
            <p>Proposal not found</p>
          </body>
        </html>
      `);
    }

    // Check if voting period has ended
    const now = new Date();
    const expiresAt = new Date(proposal.expires_at);
    
    if (now > expiresAt) {
      // Voting has ended, show results
      const totalVotes = proposal.yes_votes + proposal.no_votes;
      const yesPercentage = totalVotes > 0 ? Math.round((proposal.yes_votes / totalVotes) * 100) : 0;
      const result = yesPercentage > 50 ? 'PASSED' : 'REJECTED';
      
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${hostUrl}/api/og?type=results&proposal=${encodeURIComponent(proposal.title)}&yes=${proposal.yes_votes}&no=${proposal.no_votes}&result=${result}" />
            <meta property="fc:frame:button:1" content="View DAO" />
            <meta property="fc:frame:button:1:action" content="post_redirect" />
            <meta property="fc:frame:button:1:target" content="${hostUrl}/dao/${proposal.dao_id}" />
            <meta property="og:title" content="Voting Results: ${result}" />
          </head>
          <body>
            <p>Voting has ended. Result: ${result}</p>
          </body>
        </html>
      `);
    }

    // Handle vote
    if (buttonIndex) {
      // Check if user has already voted
      const { data: existingVote, error: voteCheckError } = await supabase
        .from('votes')
        .select('*')
        .eq('proposal_id', proposalId)
        .eq('voter_fid', fid)
        .single();

      if (existingVote) {
        return res.status(200).send(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta property="fc:frame" content="vNext" />
              <meta property="fc:frame:image" content="${hostUrl}/api/og?type=error&message=You have already voted" />
              <meta property="fc:frame:button:1" content="View Results" />
              <meta property="fc:frame:button:1:action" content="post" />
              <meta property="fc:frame:button:1:target" content="${hostUrl}/api/frames/proposal?id=${proposalId}" />
              <meta property="og:title" content="Already Voted" />
            </head>
            <body>
              <p>You have already voted on this proposal</p>
            </body>
          </html>
        `);
      }

      // Record the vote
      const choice = buttonIndex === 1 ? 'yes' : 'no';
      
      const { error: voteError } = await supabase
        .from('votes')
        .insert({
          proposal_id: proposalId,
          voter_fid: fid,
          choice
        });

      if (voteError) throw voteError;

      // Update the vote count
      const voteField = choice === 'yes' ? 'yes_votes' : 'no_votes';
      const { data: updatedProposal, error: updateError } = await supabase
        .from('proposals')
        .update({ [voteField]: proposal[voteField] + 1 })
        .eq('id', proposalId)
        .select()
        .single();

      if (updateError) throw updateError;

      // Show updated results
      const totalVotes = updatedProposal.yes_votes + updatedProposal.no_votes;
      const yesPercentage = Math.round((updatedProposal.yes_votes / totalVotes) * 100);
      
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${hostUrl}/api/og?type=voted&proposal=${encodeURIComponent(updatedProposal.title)}&yes=${updatedProposal.yes_votes}&no=${updatedProposal.no_votes}&choice=${choice}" />
            <meta property="fc:frame:button:1" content="View Results" />
            <meta property="fc:frame:button:1:action" content="post" />
            <meta property="fc:frame:button:1:target" content="${hostUrl}/api/frames/proposal?id=${proposalId}" />
            <meta property="og:title" content="Vote Recorded" />
          </head>
          <body>
            <p>Your vote has been recorded. Current results: ${updatedProposal.yes_votes} Yes / ${updatedProposal.no_votes} No</p>
          </body>
        </html>
      `);
    }

    // Show voting options
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${hostUrl}/api/og?type=proposal&title=${encodeURIComponent(proposal.title)}&description=${encodeURIComponent(proposal.description)}&yes=${proposal.yes_votes}&no=${proposal.no_votes}" />
          <meta property="fc:frame:button:1" content="✅ Yes" />
          <meta property="fc:frame:button:1:action" content="post" />
          <meta property="fc:frame:button:2" content="❌ No" />
          <meta property="fc:frame:button:2:action" content="post" />
          <meta property="fc:frame:post_url" content="${hostUrl}/api/frames/proposal?id=${proposalId}" />
          <meta property="og:title" content="Vote on Proposal: ${proposal.title}" />
        </head>
        <body>
          <p>Vote on proposal: ${proposal.title}</p>
        </body>
      </html>
    `);
  } catch (error: any) {
    console.error('Error handling proposal:', error);
    
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${hostUrl}/api/og?type=error&message=${encodeURIComponent('An error occurred')}" />
          <meta property="fc:frame:button:1" content="Back to Home" />
          <meta property="fc:frame:button:1:action" content="post_redirect" />
          <meta property="fc:frame:button:1:target" content="${hostUrl}" />
          <meta property="og:title" content="Error" />
        </head>
        <body>
          <p>Error: ${error.message}</p>
        </body>
      </html>
    `);
  }
}
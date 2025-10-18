import { NextApiRequest, NextApiResponse } from 'next';

// Mock database for token balances
const mockTokenBalances = {
  'fid-1': 1000,
  'fid-2': 500,
  'fid-3': 2000,
  'fid-4': 750
};

// Mock database for votes
const mockVotes = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    // Get votes for a proposal
    const { proposalId } = req.query;
    
    if (!proposalId) {
      return res.status(400).json({ error: 'Missing proposalId parameter' });
    }
    
    // Return votes for the proposal
    return res.status(200).json({
      votes: mockVotes[proposalId as string] || {},
      totalVotes: calculateTotalVotes(proposalId as string)
    });
  } else if (req.method === 'POST') {
    // Cast a token-weighted vote
    const { fid, proposalId, voteDirection, voteWeight } = req.body;
    
    if (!fid || !proposalId || !voteDirection) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    // Get user's token balance
    const userBalance = mockTokenBalances[`fid-${fid}`] || 0;
    
    // Calculate vote weight (either specified or full balance)
    const tokenWeight = voteWeight ? Math.min(voteWeight, userBalance) : userBalance;
    
    if (tokenWeight <= 0) {
      return res.status(400).json({ error: 'Insufficient token balance' });
    }
    
    // Initialize proposal votes if not exists
    if (!mockVotes[proposalId]) {
      mockVotes[proposalId] = {
        yes: 0,
        no: 0,
        abstain: 0,
        voterCount: 0,
        voters: {}
      };
    }
    
    // Check if user has already voted
    const hasVoted = mockVotes[proposalId].voters[fid];
    
    if (hasVoted) {
      // Remove previous vote
      mockVotes[proposalId][hasVoted.direction] -= hasVoted.weight;
    } else {
      // Increment voter count for new voters
      mockVotes[proposalId].voterCount += 1;
    }
    
    // Record new vote
    mockVotes[proposalId][voteDirection] += tokenWeight;
    mockVotes[proposalId].voters[fid] = {
      direction: voteDirection,
      weight: tokenWeight,
      timestamp: new Date().toISOString()
    };
    
    // Update user stats (in a real app, this would be a database call)
    // updateUserStats(fid, 'votes_cast');
    
    return res.status(200).json({
      success: true,
      vote: {
        direction: voteDirection,
        weight: tokenWeight
      },
      proposalVotes: mockVotes[proposalId]
    });
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}

// Helper function to calculate total votes
function calculateTotalVotes(proposalId: string) {
  if (!mockVotes[proposalId]) return 0;
  
  return mockVotes[proposalId].yes + mockVotes[proposalId].no + mockVotes[proposalId].abstain;
}
import React, { useState } from 'react';
import { Box, Button, Typography, Slider, TextField, Paper, Chip } from '@mui/material';
import { ThumbUp, ThumbDown, HourglassEmpty } from '@mui/icons-material';

interface TokenVotingProps {
  proposalId: string;
  userFid: string;
  userTokenBalance: number;
  onVote?: (direction: string, weight: number) => void;
}

export default function TokenVoting({ 
  proposalId, 
  userFid, 
  userTokenBalance = 0,
  onVote 
}: TokenVotingProps) {
  const [voteWeight, setVoteWeight] = useState<number>(userTokenBalance);
  const [customWeight, setCustomWeight] = useState<boolean>(false);
  const [selectedVote, setSelectedVote] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState<boolean>(false);

  const handleVoteWeightChange = (event: Event, newValue: number | number[]) => {
    setVoteWeight(newValue as number);
  };

  const handleCustomWeightToggle = () => {
    setCustomWeight(!customWeight);
    if (!customWeight) {
      setVoteWeight(userTokenBalance / 2); // Default to half balance when custom is enabled
    } else {
      setVoteWeight(userTokenBalance); // Reset to full balance when custom is disabled
    }
  };

  const handleVoteSelect = (direction: string) => {
    setSelectedVote(direction);
  };

  const handleVoteSubmit = async () => {
    if (!selectedVote || voteWeight <= 0) return;
    
    setIsVoting(true);
    
    try {
      // In a real app, this would be an API call
      const response = await fetch('/api/votes/token-vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fid: userFid,
          proposalId,
          voteDirection: selectedVote,
          voteWeight
        }),
      });
      
      const data = await response.json();
      
      if (data.success && onVote) {
        onVote(selectedVote, voteWeight);
      }
    } catch (error) {
      console.error('Error casting vote:', error);
    } finally {
      setIsVoting(false);
      // Reset selection after voting
      setSelectedVote(null);
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Token-Based Voting
      </Typography>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Your voting power: <Chip label={`${userTokenBalance} tokens`} size="small" />
        </Typography>
      </Box>
      
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button 
          variant={selectedVote === 'yes' ? 'contained' : 'outlined'} 
          color="success"
          startIcon={<ThumbUp />}
          onClick={() => handleVoteSelect('yes')}
          disabled={isVoting || userTokenBalance <= 0}
          fullWidth
        >
          Yes
        </Button>
        
        <Button 
          variant={selectedVote === 'no' ? 'contained' : 'outlined'} 
          color="error"
          startIcon={<ThumbDown />}
          onClick={() => handleVoteSelect('no')}
          disabled={isVoting || userTokenBalance <= 0}
          fullWidth
        >
          No
        </Button>
        
        <Button 
          variant={selectedVote === 'abstain' ? 'contained' : 'outlined'} 
          color="info"
          startIcon={<HourglassEmpty />}
          onClick={() => handleVoteSelect('abstain')}
          disabled={isVoting || userTokenBalance <= 0}
          fullWidth
        >
          Abstain
        </Button>
      </Box>
      
      {selectedVote && (
        <>
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2">
                Vote weight: {voteWeight} tokens
              </Typography>
              <Button 
                size="small" 
                onClick={handleCustomWeightToggle}
                disabled={isVoting}
              >
                {customWeight ? 'Use Full Balance' : 'Custom Amount'}
              </Button>
            </Box>
            
            {customWeight && (
              <Slider
                value={voteWeight}
                onChange={handleVoteWeightChange}
                aria-labelledby="vote-weight-slider"
                valueLabelDisplay="auto"
                step={1}
                min={1}
                max={userTokenBalance}
                disabled={isVoting}
              />
            )}
          </Box>
          
          <Button 
            variant="contained" 
            color="primary"
            fullWidth
            onClick={handleVoteSubmit}
            disabled={isVoting || voteWeight <= 0}
          >
            {isVoting ? 'Voting...' : 'Cast Vote'}
          </Button>
        </>
      )}
    </Paper>
  );
}
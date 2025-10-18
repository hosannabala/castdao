import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { getFrameMetadata } from '@coinbase/onchainkit';
import { Avatar, Button, Card, Box, Typography, Grid, Chip } from '@mui/material';
import { HowToVote, People, Add } from '@mui/icons-material';

// Mock data for DAO information
const mockDaoData = {
  name: 'Farcaster Community DAO',
  description: 'A decentralized autonomous organization for the Farcaster community to govern and fund projects.',
  memberCount: 1243,
  proposalCount: 37,
  treasury: '10,000 ETH',
  avatar: '/images/dao-avatar.png',
  joined: false
};

// Mock data for proposals
const mockProposals = [
  {
    id: 'prop-1',
    title: 'Fund Developer Grants Program',
    description: 'Allocate 500 ETH for developer grants to build on Farcaster.',
    votes: { yes: 423, no: 89 },
    endDate: '2023-06-17'
  },
  {
    id: 'prop-2',
    title: 'Improve Governance Process',
    description: 'Update the governance process to include a discussion period before voting.',
    votes: { yes: 356, no: 124 },
    endDate: '2023-06-15'
  }
];

export default function DaoProfile() {
  const router = useRouter();
  const { daoId } = router.query;
  const [daoData, setDaoData] = useState(mockDaoData);

  // Base URL for production or development
  const BASE_URL = process.env.VERCEL_URL 
    ? `https://${process.env.VERCEL_URL}` 
    : 'http://localhost:3000';

  // Frame metadata for Farcaster
  const frameMetadata = getFrameMetadata({
    buttons: [
      { label: 'View Proposals', action: 'post' },
      { label: 'Join DAO', action: 'post' },
      { label: 'Create Proposal', action: 'post_redirect' },
      { label: 'View Web', action: 'link' }
    ],
    image: {
      src: `${BASE_URL}/api/og?type=dao&dao=${daoId}`,
      aspectRatio: '1.91:1',
    },
    postUrl: `${BASE_URL}/api/frames/dao?daoId=${daoId}`,
  });

  const toggleMembership = () => {
    setDaoData({
      ...daoData,
      joined: !daoData.joined,
      memberCount: daoData.joined ? daoData.memberCount - 1 : daoData.memberCount + 1
    });
  };

  return (
    <>
      <Head>
        <title>{daoData.name} | CastDAO</title>
        <meta name="description" content={daoData.description} />
        {frameMetadata}
      </Head>

      <Box sx={{ maxWidth: 1200, margin: '0 auto', padding: 3 }}>
        {/* DAO Header */}
        <Card sx={{ mb: 4, p: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Avatar 
                src={daoData.avatar} 
                alt={daoData.name}
                sx={{ width: 100, height: 100 }}
              />
            </Grid>
            <Grid item xs>
              <Typography variant="h4" component="h1" gutterBottom>
                {daoData.name}
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {daoData.description}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip icon={<People />} label={`${daoData.memberCount} Members`} />
                <Chip icon={<HowToVote />} label={`${daoData.proposalCount} Proposals`} />
                <Chip label={`Treasury: ${daoData.treasury}`} />
              </Box>
            </Grid>
            <Grid item>
              <Box sx={{ display: 'flex', gap: 2, flexDirection: 'column' }}>
                <Button 
                  variant={daoData.joined ? "outlined" : "contained"} 
                  color={daoData.joined ? "error" : "primary"}
                  onClick={toggleMembership}
                >
                  {daoData.joined ? "Leave DAO" : "Join DAO"}
                </Button>
                <Button 
                  variant="contained" 
                  color="secondary"
                  startIcon={<Add />}
                  component={Link}
                  href={`/dao/${daoId}/create-proposal`}
                >
                  Create Proposal
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Card>

        {/* Active Proposals */}
        <Typography variant="h5" component="h2" gutterBottom>
          Active Proposals
        </Typography>
        
        {mockProposals.map((proposal) => (
          <Card key={proposal.id} sx={{ mb: 2, p: 2 }}>
            <Link href={`/dao/${daoId}/proposal/${proposal.id}`} passHref style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography variant="h6" component="h3">
                {proposal.title}
              </Typography>
            </Link>
            <Typography variant="body2" color="text.secondary" paragraph>
              {proposal.description}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Chip 
                  size="small" 
                  label={`Yes: ${proposal.votes.yes}`} 
                  color="success" 
                />
                <Chip 
                  size="small" 
                  label={`No: ${proposal.votes.no}`} 
                  color="error" 
                />
              </Box>
              <Typography variant="caption">
                Ends: {proposal.endDate}
              </Typography>
            </Box>
          </Card>
        ))}
      </Box>
    </>
  );
}
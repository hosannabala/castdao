// Sample data seeding script for CastDAO
// Run with: node scripts/seed-data.js

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials. Please check your .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Sample data
const sampleDAOs = [
  {
    name: 'Developer DAO',
    description: 'A community of web3 developers building the future of the internet.',
    creator_fid: 1001,
    contract_address: '0x' + Math.random().toString(16).substring(2, 42),
  },
  {
    name: 'Design Collective',
    description: 'Designers collaborating on web3 projects and design systems.',
    creator_fid: 1002,
    contract_address: '0x' + Math.random().toString(16).substring(2, 42),
  },
  {
    name: 'Content Creator Guild',
    description: 'Supporting content creators in the web3 ecosystem.',
    creator_fid: 1003,
    contract_address: '0x' + Math.random().toString(16).substring(2, 42),
  }
];

// Function to create sample proposals for a DAO
const createProposals = async (daoId) => {
  // Set expiration dates
  const activeDate = new Date();
  activeDate.setDate(activeDate.getDate() + 2);
  
  const expiredDate = new Date();
  expiredDate.setDate(expiredDate.getDate() - 1);

  const proposals = [
    {
      dao_id: daoId,
      title: 'Fund community hackathon',
      description: 'Allocate 5 ETH to organize a community hackathon focused on Farcaster integrations.',
      proposer_fid: 1001,
      yes_votes: 12,
      no_votes: 3,
      expires_at: activeDate.toISOString(),
    },
    {
      dao_id: daoId,
      title: 'Create educational content',
      description: 'Hire content creators to produce educational materials about our DAO and its mission.',
      proposer_fid: 1002,
      yes_votes: 8,
      no_votes: 7,
      expires_at: activeDate.toISOString(),
    },
    {
      dao_id: daoId,
      title: 'Partner with Protocol X',
      description: 'Form a strategic partnership with Protocol X to expand our ecosystem reach.',
      proposer_fid: 1003,
      yes_votes: 15,
      no_votes: 2,
      expires_at: expiredDate.toISOString(),
    }
  ];

  for (const proposal of proposals) {
    const { data, error } = await supabase
      .from('proposals')
      .insert(proposal)
      .select();
    
    if (error) {
      console.error('Error creating proposal:', error);
    } else {
      console.log('Created proposal:', data[0].title);
      
      // Add some sample votes
      await createSampleVotes(data[0].id, proposal.yes_votes, proposal.no_votes);
    }
  }
};

// Function to create sample votes for a proposal
const createSampleVotes = async (proposalId, yesCount, noCount) => {
  const votes = [];
  
  // Create yes votes
  for (let i = 0; i < yesCount; i++) {
    votes.push({
      proposal_id: proposalId,
      voter_fid: 2000 + i,
      choice: 'yes',
    });
  }
  
  // Create no votes
  for (let i = 0; i < noCount; i++) {
    votes.push({
      proposal_id: proposalId,
      voter_fid: 3000 + i,
      choice: 'no',
    });
  }
  
  if (votes.length > 0) {
    const { error } = await supabase
      .from('votes')
      .insert(votes);
    
    if (error) {
      console.error('Error creating votes:', error);
    } else {
      console.log(`Created ${votes.length} votes for proposal ${proposalId}`);
    }
  }
};

// Main seeding function
const seedData = async () => {
  console.log('Starting to seed data...');
  
  // Clear existing data (optional)
  console.log('Clearing existing data...');
  await supabase.from('votes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('proposals').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('daos').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  
  // Create DAOs
  console.log('Creating DAOs...');
  for (const dao of sampleDAOs) {
    const { data, error } = await supabase
      .from('daos')
      .insert(dao)
      .select();
    
    if (error) {
      console.error('Error creating DAO:', error);
    } else {
      console.log('Created DAO:', data[0].name);
      
      // Create proposals for this DAO
      await createProposals(data[0].id);
    }
  }
  
  console.log('Seeding completed successfully!');
};

// Run the seeding function
seedData().catch(console.error);
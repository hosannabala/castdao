-- Create tables for CastDAO v2

-- DAOs table
CREATE TABLE daos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  logo_url TEXT,
  creator_fid BIGINT NOT NULL,
  contract_address TEXT,
  token_address TEXT,
  voting_type TEXT DEFAULT 'equal' CHECK (voting_type IN ('equal', 'token')),
  member_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Proposals table
CREATE TABLE proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dao_id UUID REFERENCES daos(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  proposer_fid BIGINT NOT NULL,
  yes_votes INTEGER DEFAULT 0,
  no_votes INTEGER DEFAULT 0,
  voting_mode TEXT DEFAULT 'yes_no' CHECK (voting_mode IN ('yes_no', 'sentiment')),
  discussion_cast_id TEXT,
  participation_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Votes table
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
  voter_fid BIGINT NOT NULL,
  choice TEXT CHECK (choice IN ('yes', 'no')),
  tx_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(proposal_id, voter_fid)
);

-- UserStats table for reputation and badges
CREATE TABLE user_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fid BIGINT NOT NULL,
  dao_id UUID REFERENCES daos(id) ON DELETE CASCADE,
  proposals_created INTEGER DEFAULT 0,
  votes_cast INTEGER DEFAULT 0,
  proposals_passed INTEGER DEFAULT 0,
  total_points INTEGER DEFAULT 0,
  badge_level TEXT DEFAULT 'Bronze' CHECK (badge_level IN ('Bronze', 'Silver', 'Gold', 'Diamond')),
  streak_days INTEGER DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(fid, dao_id)
);

-- Reactions table for sentiment voting
CREATE TABLE reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
  voter_fid BIGINT NOT NULL,
  reaction_type TEXT CHECK (reaction_type IN ('🔥', '💡', '💀')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(proposal_id, voter_fid)
);

-- Achievements table for gamification
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fid BIGINT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Proposal discussions table
CREATE TABLE discussions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
  cast_id TEXT NOT NULL,
  author_fid BIGINT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_daos_creator_fid ON daos(creator_fid);
CREATE INDEX idx_proposals_dao_id ON proposals(dao_id);
CREATE INDEX idx_votes_proposal_id ON votes(proposal_id);
CREATE INDEX idx_votes_voter_fid ON votes(voter_fid);
CREATE INDEX idx_user_stats_fid ON user_stats(fid);
CREATE INDEX idx_user_stats_dao_id ON user_stats(dao_id);
CREATE INDEX idx_reactions_proposal_id ON reactions(proposal_id);
CREATE INDEX idx_reactions_voter_fid ON reactions(voter_fid);
CREATE INDEX idx_achievements_fid ON achievements(fid);
CREATE INDEX idx_discussions_proposal_id ON discussions(proposal_id);
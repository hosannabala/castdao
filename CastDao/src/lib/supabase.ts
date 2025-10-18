import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types based on our schema
export type DAO = {
  id: string;
  name: string;
  description: string;
  logo_url?: string;
  creator_fid: number;
  contract_address?: string;
  token_address?: string;
  voting_type: 'equal' | 'token';
  member_count: number;
  created_at: string;
};

export type Proposal = {
  id: string;
  dao_id: string;
  title: string;
  description: string;
  proposer_fid: number;
  yes_votes: number;
  no_votes: number;
  voting_mode: 'yes_no' | 'sentiment';
  discussion_cast_id?: string;
  participation_count: number;
  created_at: string;
  expires_at: string;
};

export type Vote = {
  id: string;
  proposal_id: string;
  voter_fid: number;
  choice: 'yes' | 'no';
  tx_hash?: string;
  created_at: string;
};

export type UserStats = {
  id: string;
  fid: number;
  dao_id: string;
  proposals_created: number;
  votes_cast: number;
  proposals_passed: number;
  total_points: number;
  badge_level: 'Bronze' | 'Silver' | 'Gold' | 'Diamond';
  streak_days: number;
  last_activity_date?: string;
  created_at: string;
  updated_at: string;
};

export type Reaction = {
  id: string;
  proposal_id: string;
  voter_fid: number;
  reaction_type: '🔥' | '💡' | '💀';
  created_at: string;
};

export type Achievement = {
  id: string;
  fid: number;
  title: string;
  description: string;
  icon: string;
  earned_at: string;
};

export type Discussion = {
  id: string;
  proposal_id: string;
  cast_id: string;
  author_fid: number;
  content: string;
  created_at: string;
};
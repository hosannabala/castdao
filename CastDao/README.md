# CastDAO

A Farcaster-integrated mini dApp for creating and managing social DAOs with proposal voting through Frames.

## Features

- Create microDAOs instantly
- Post proposals as Farcaster casts
- Vote on proposals directly from Frames
- View live tallies and results
- Browse DAO directory
- Interactive Analytics Dashboard with sentiment analysis
- Gamification features (streaks, achievements, badges)
- Proposal discussion threads
- Enhanced DAO profile pages
- Token-based weighted voting
- Full Farcaster Frame integration for all features

## Tech Stack

- Frontend: Next.js with Farcaster Frames
- Backend: Next.js API routes
- Database: Supabase (DAO, Proposal, Vote, User, Achievement, Streak tables)
- Authentication: Farcaster ID (FID) + Wallet signature
- Analytics: Custom visualization components
- Frames: Coinbase OnchainKit for Frame metadata

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see `.env.example`)
4. Run the development server: `npm run dev`

## Database Schema

- DAO Table: id, name, description, logo_url, creator_fid, contract_address, created_at
- Proposal Table: id, dao_id, title, description, proposer_fid, yes_votes, no_votes, created_at, expires_at
- Votes Table: id, proposal_id, voter_fid, choice, tx_hash, created_at, token_weight
- User Stats Table: fid, total_points, badge_level, current_streak, longest_streak, proposals_created, votes_cast, last_active_date
- Achievements Table: id, fid, achievement_type, achievement_data, points, created_at
- Discussions Table: id, proposal_id, fid, content, parent_id, created_at
- Token Balances Table: fid, token_address, balance

## Feature Documentation

### Analytics Dashboard
The Analytics Dashboard provides insights into DAO activity with:
- Sentiment analysis of proposal votes
- Badge distribution visualization
- Interactive Farcaster Frame integration

### Gamification Features
- Streak tracking: Users earn points for daily participation
- Achievements: Special badges for milestones (creating proposals, voting, etc.)
- Badge levels: Users progress through levels based on participation

### Discussion Threads
- Threaded conversations on proposals
- Reply functionality
- Integration with Farcaster Frames

### Token-Based Voting
- Weight votes based on token holdings
- Partial voting (split voting power)
- Support for Yes/No/Abstain options

### Frame Integration
All major features support Farcaster Frames:
- DAO profiles
- Proposal voting
- Analytics
- User profiles
- Discussions

## Running the Application

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

For deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)
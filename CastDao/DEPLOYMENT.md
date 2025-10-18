# CastDAO Deployment Guide

This guide covers how to deploy the CastDAO application to production.

## Deploying to Vercel (Recommended)

### 1. Push to GitHub

First, push your code to a GitHub repository:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 2. Deploy with Vercel

1. Go to [Vercel](https://vercel.com) and sign in
2. Click "New Project" and import your GitHub repository
3. Configure the project:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `next build`
   - Output Directory: .next
4. Add environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_NEYNAR_API_KEY=your-neynar-api-key
   NEXT_PUBLIC_HOST_URL=https://your-vercel-domain.vercel.app
   NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS=your-token-contract-address
   NEXT_PUBLIC_ACHIEVEMENT_POINTS_THRESHOLD=100
   ```
5. Click "Deploy"

### 3. Update Farcaster Frame URLs

After deployment, update your `NEXT_PUBLIC_HOST_URL` to match your Vercel domain.

## Supabase Production Setup

1. Create a production Supabase project
2. Run the schema SQL from `supabase/schema.sql`
3. Update your environment variables with production Supabase credentials
4. (Optional) Run the seed script to populate sample data:
   ```bash
   node scripts/seed-data.js
   ```

## New Features Deployment

### Analytics Dashboard
- Ensure your Supabase database has the necessary tables for analytics data
- The analytics dashboard will automatically work with the Frame API endpoints

### Gamification Features
- Make sure the User Stats and Achievements tables are created in Supabase
- Set the `NEXT_PUBLIC_ACHIEVEMENT_POINTS_THRESHOLD` environment variable to define badge level thresholds

### Token-Based Voting
- Set the `NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS` to your DAO token contract
- For testing, you can use the mock token balances in the API

### Frame Integration
- All Frame endpoints will automatically use your `NEXT_PUBLIC_HOST_URL` for generating Frame metadata
- Test your Frames using the [Farcaster Frame validator](https://warpcast.com/~/developers/frames)

## Testing Your Deployment

1. Visit your deployed application URL
2. Test the Farcaster Frame integration using the Warpcast Frame validator:
   [https://warpcast.com/~/developers/frames](https://warpcast.com/~/developers/frames)
3. Paste your deployed URL to validate the frame

## Monitoring and Maintenance

- Set up monitoring with Vercel Analytics
- Check Supabase logs for any database errors
- Monitor API usage and rate limits for the Neynar API

## Scaling Considerations

As your CastDAO application grows:

1. Consider implementing caching for frequently accessed data
2. Set up database indexes for performance optimization
3. Implement rate limiting for API endpoints
4. Consider moving to a dedicated hosting solution if needed

## Troubleshooting Production Issues

- **Frame Not Loading**: Ensure your meta tags are correctly formatted and your domain is accessible
- **Database Connection Issues**: Check Supabase connection settings and network rules
- **API Rate Limiting**: Monitor Neynar API usage and implement backoff strategies if needed
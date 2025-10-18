# CastDAO Setup Guide

This guide will help you set up and run the CastDAO application locally.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- Neynar API key (for Farcaster integration)

## Setup Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd CastDao
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Set Up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the SQL schema from `supabase/schema.sql` to create the necessary tables

### 4. Configure Environment Variables

1. Copy the `.env.example` file to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Supabase and Neynar API credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_NEYNAR_API_KEY=your-neynar-api-key
   NEXT_PUBLIC_HOST_URL=http://localhost:3000
   ```

### 5. Seed Sample Data (Optional)

To populate your database with sample data:

```bash
node scripts/seed-data.js
```

### 6. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Deployment

### Deploying to Vercel

1. Push your code to a GitHub repository
2. Import the project in Vercel
3. Configure the environment variables in the Vercel dashboard
4. Deploy

### Deploying to Other Platforms

For other platforms, build the application:

```bash
npm run build
# or
yarn build
```

Then deploy the `.next` folder according to your platform's instructions.

## Farcaster Frames Integration

To test Frames locally:

1. Use a tool like ngrok to expose your local server:
   ```bash
   ngrok http 3000
   ```

2. Update your `.env.local` file with the ngrok URL:
   ```
   NEXT_PUBLIC_HOST_URL=https://your-ngrok-url.ngrok.io
   ```

3. Use the Warpcast Frame validator to test your frames:
   [https://warpcast.com/~/developers/frames](https://warpcast.com/~/developers/frames)

## Troubleshooting

- **Database Connection Issues**: Ensure your Supabase URL and anon key are correct
- **Frame Not Loading**: Check that your `NEXT_PUBLIC_HOST_URL` is accessible from the internet
- **API Errors**: Check the server logs for detailed error messages
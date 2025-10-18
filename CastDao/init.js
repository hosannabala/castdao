// CastDAO Initialization Script
// Run with: node init.js

const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 Initializing CastDAO project...');

// Create necessary directories if they don't exist
const directories = [
  'src/pages/api/frames',
  'src/pages/api/daos',
  'src/pages/api/proposals',
  'src/pages/api/votes',
  'src/lib',
  'src/styles',
  'src/components',
  'public',
  'scripts',
  'supabase'
];

directories.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

// Create .env.local from .env.example if it doesn't exist
if (fs.existsSync('.env.example') && !fs.existsSync('.env.local')) {
  fs.copyFileSync('.env.example', '.env.local');
  console.log('Created .env.local from .env.example');
  console.log('⚠️ Please update your environment variables in .env.local');
}

// Install dependencies
console.log('📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
}

console.log(`
🎉 CastDAO initialization complete!

Next steps:
1. Update your environment variables in .env.local
2. Set up your Supabase database using supabase/schema.sql
3. Run the development server with: npm run dev
4. (Optional) Seed sample data with: node scripts/seed-data.js

For more information, see:
- SETUP.md for detailed setup instructions
- DEPLOYMENT.md for deployment guide
`);
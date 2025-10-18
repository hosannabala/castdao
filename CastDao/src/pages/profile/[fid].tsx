import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { generateFrameMetaTags } from '@/lib/frames';

type Achievement = {
  id: string;
  fid: number;
  title: string;
  icon: string;
  earned_at: string;
};

type UserStats = {
  fid: number;
  total_points: number;
  badge_level: string;
  current_streak: number;
  longest_streak: number;
  proposals_created: number;
  votes_cast: number;
};

export default function UserProfile() {
  const router = useRouter();
  const { fid } = router.query;
  
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  const frameMetaTags = generateFrameMetaTags({
    buttons: [
      { text: 'View Achievements' },
      { text: 'View DAOs' },
      { text: 'Back to Home' }
    ],
    image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=profile&fid=${fid}`,
    post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/profile`
  });
  
  useEffect(() => {
    if (!fid) return;
    
    async function fetchUserData() {
      setLoading(true);
      try {
        // Fetch user achievements
        const achievementsRes = await fetch(`/api/achievements?fid=${fid}`);
        const achievementsData = await achievementsRes.json();
        
        // Fetch user stats
        const statsRes = await fetch(`/api/user-stats?fid=${fid}`);
        const statsData = await statsRes.json();
        
        setAchievements(achievementsData.achievements || []);
        setUserStats(statsData.stats || null);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchUserData();
  }, [fid]);
  
  // Helper function to get badge emoji
  const getBadgeEmoji = (level: string) => {
    switch (level) {
      case 'Diamond': return '💎';
      case 'Gold': return '🥇';
      case 'Silver': return '🥈';
      case 'Bronze': return '🥉';
      default: return '🥉';
    }
  };
  
  return (
    <>
      <Head>
        <title>User Profile | CastDAO</title>
        {frameMetaTags}
      </Head>
      
      <main className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">User Profile</h1>
            <Link href="/" className="px-4 py-2 bg-purple-600 rounded-md hover:bg-purple-700 transition">
              Back to Home
            </Link>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <>
              {/* User Stats Card */}
              <div className="bg-gray-800 rounded-lg p-6 mb-8">
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-2xl">
                    {userStats?.badge_level && getBadgeEmoji(userStats.badge_level)}
                  </div>
                  <div className="ml-4">
                    <h2 className="text-2xl font-bold">FID: {fid}</h2>
                    <p className="text-gray-400">
                      {userStats?.badge_level || 'Bronze'} • {userStats?.total_points || 0} points
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-700 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Current Streak</p>
                    <p className="text-2xl font-bold">{userStats?.current_streak || 0} days 🔥</p>
                  </div>
                  <div className="bg-gray-700 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Longest Streak</p>
                    <p className="text-2xl font-bold">{userStats?.longest_streak || 0} days 🔥</p>
                  </div>
                  <div className="bg-gray-700 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Proposals Created</p>
                    <p className="text-2xl font-bold">{userStats?.proposals_created || 0}</p>
                  </div>
                  <div className="bg-gray-700 rounded-lg p-4 text-center">
                    <p className="text-gray-400 text-sm">Votes Cast</p>
                    <p className="text-2xl font-bold">{userStats?.votes_cast || 0}</p>
                  </div>
                </div>
              </div>
              
              {/* Achievements Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4">Achievements</h2>
                {achievements.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {achievements.map((achievement) => (
                      <div key={achievement.id} className="bg-gray-800 rounded-lg p-4 flex items-center">
                        <div className="text-3xl mr-3">{achievement.icon}</div>
                        <div>
                          <h3 className="font-bold">{achievement.title}</h3>
                          <p className="text-gray-400 text-sm">
                            {new Date(achievement.earned_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-800 rounded-lg p-6 text-center">
                    <p className="text-xl">No achievements yet</p>
                    <p className="text-gray-400 mt-2">
                      Start participating in DAOs to earn achievements!
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { generateFrameMetaTags } from '@/lib/frames';
import { DAO, Proposal, UserStats } from '@/lib/supabase';

interface ExplorerData {
  trendingByVotes: (DAO & { proposals: { count: number } })[];
  trendingByProposals: (DAO & { proposals: { count: number } })[];
  topVoters: UserStats[];
  activeProposals: (Proposal & { daos: { name: string } })[];
}

const BADGE_EMOJIS = {
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  diamond: '💎'
};

export default function Explorer() {
  const router = useRouter();
  const [data, setData] = useState<ExplorerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('trending');

  useEffect(() => {
    async function fetchExplorerData() {
      try {
        const response = await fetch('/api/dao/trending');
        if (!response.ok) {
          throw new Error('Failed to fetch explorer data');
        }
        const explorerData = await response.json();
        setData(explorerData);
      } catch (error) {
        console.error('Error fetching explorer data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchExplorerData();
  }, []);

  const frameMetaTags = generateFrameMetaTags({
    buttons: [
      { text: 'Trending DAOs' },
      { text: 'Top Voters' },
      { text: 'Active Proposals' },
      { text: 'Analytics' }
    ],
    image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=explorer`,
    post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/explorer`
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>CastDAO Explorer | Discover Top DAOs and Proposals</title>
        {frameMetaTags}
      </Head>

      <main className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-8 text-center">CastDAO Explorer</h1>
          
          {/* Tabs */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-gray-800 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('trending')}
                className={`px-4 py-2 rounded-md ${
                  activeTab === 'trending' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                Trending DAOs
              </button>
              <button
                onClick={() => setActiveTab('voters')}
                className={`px-4 py-2 rounded-md ${
                  activeTab === 'voters' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                Top Voters
              </button>
              <button
                onClick={() => setActiveTab('proposals')}
                className={`px-4 py-2 rounded-md ${
                  activeTab === 'proposals' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                Active Proposals
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2 rounded-md ${
                  activeTab === 'analytics' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                Analytics
              </button>
            </div>
          </div>

          {/* Content based on active tab */}
          <div className="mt-8">
            {activeTab === 'trending' && data && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Most Voted DAOs</h2>
                  <div className="grid gap-4">
                    {data.trendingByVotes.map((dao) => (
                      <Link 
                        href={`/dao/${dao.id}`} 
                        key={dao.id}
                        className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition"
                      >
                        <div className="flex items-center">
                          {dao.logo_url && (
                            <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                              <img src={dao.logo_url} alt={dao.name} className="w-full h-full object-cover" />
                            </div>
                          )}
                          <div>
                            <h3 className="text-lg font-medium">{dao.name}</h3>
                            <p className="text-gray-400 text-sm truncate max-w-xs">{dao.description}</p>
                            <div className="flex items-center mt-2 text-sm text-gray-400">
                              <span className="mr-4">{dao.proposals.count} proposals</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h2 className="text-2xl font-bold mb-4">Most Active DAOs</h2>
                  <div className="grid gap-4">
                    {data.trendingByProposals.map((dao) => (
                      <Link 
                        href={`/dao/${dao.id}`} 
                        key={dao.id}
                        className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition"
                      >
                        <div className="flex items-center">
                          {dao.logo_url && (
                            <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                              <img src={dao.logo_url} alt={dao.name} className="w-full h-full object-cover" />
                            </div>
                          )}
                          <div>
                            <h3 className="text-lg font-medium">{dao.name}</h3>
                            <p className="text-gray-400 text-sm truncate max-w-xs">{dao.description}</p>
                            <div className="flex items-center mt-2 text-sm text-gray-400">
                              <span className="mr-4">{dao.proposals.count} proposals</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'voters' && data && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Top Voters by Reputation</h2>
                <div className="bg-gray-800 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-700">
                        <th className="px-4 py-3 text-left">Rank</th>
                        <th className="px-4 py-3 text-left">User</th>
                        <th className="px-4 py-3 text-left">Badge</th>
                        <th className="px-4 py-3 text-left">Points</th>
                        <th className="px-4 py-3 text-left">Votes</th>
                        <th className="px-4 py-3 text-left">Proposals</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topVoters.map((voter, index) => (
                        <tr key={voter.fid} className="border-t border-gray-700">
                          <td className="px-4 py-3">{index + 1}</td>
                          <td className="px-4 py-3">FID: {voter.fid}</td>
                          <td className="px-4 py-3">
                            {voter.badge_level && BADGE_EMOJIS[voter.badge_level.toLowerCase() as keyof typeof BADGE_EMOJIS]} {voter.badge_level}
                          </td>
                          <td className="px-4 py-3">{voter.total_points}</td>
                          <td className="px-4 py-3">{voter.votes_cast}</td>
                          <td className="px-4 py-3">{voter.proposals_created}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'proposals' && data && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Most Active Proposals</h2>
                <div className="grid gap-4">
                  {data.activeProposals.map((proposal) => {
                    const isActive = new Date(proposal.voting_ends_at) > new Date();
                    return (
                      <Link 
                        href={`/proposal/${proposal.id}`} 
                        key={proposal.id}
                        className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition"
                      >
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="text-lg font-medium">{proposal.title}</h3>
                            <span className={`px-2 py-1 text-xs rounded ${isActive ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                              {isActive ? 'Active' : 'Ended'}
                            </span>
                          </div>
                          <p className="text-purple-400 text-sm mt-1">{proposal.daos.name}</p>
                          <div className="flex items-center mt-2 text-sm text-gray-400">
                            <span className="mr-4">{proposal.participation_count} participants</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-800 rounded-lg p-6">
                  <h2 className="text-2xl font-bold mb-4">DAO Activity</h2>
                  <p className="text-gray-400 mb-4">Analytics dashboard coming soon with interactive charts showing:</p>
                  <ul className="list-disc list-inside text-gray-300 space-y-2">
                    <li>DAO growth over time</li>
                    <li>Proposal creation trends</li>
                    <li>Voting participation rates</li>
                    <li>Sentiment distribution across proposals</li>
                  </ul>
                </div>
                
                <div className="bg-gray-800 rounded-lg p-6">
                  <h2 className="text-2xl font-bold mb-4">User Engagement</h2>
                  <p className="text-gray-400 mb-4">Detailed metrics on user participation:</p>
                  <ul className="list-disc list-inside text-gray-300 space-y-2">
                    <li>Badge distribution</li>
                    <li>Average votes per user</li>
                    <li>Reputation growth trends</li>
                    <li>Most active time periods</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
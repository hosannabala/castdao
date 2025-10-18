import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { generateFrameMetaTags } from '@/lib/frames';

// Mock data for charts
const mockData = {
  sentimentDistribution: { love: 45, interesting: 35, no: 20 },
  badgeDistribution: { bronze: 65, silver: 25, gold: 8, diamond: 2 }
};

export default function AnalyticsDashboard() {
  const [activeChart, setActiveChart] = useState('sentimentDistribution');

  const frameMetaTags = generateFrameMetaTags({
    buttons: [
      { text: 'Sentiment Analysis' },
      { text: 'Badge Distribution' },
      { text: 'Back to Explorer' }
    ],
    image: `${process.env.NEXT_PUBLIC_HOST}/api/og?type=explorer-analytics`,
    post_url: `${process.env.NEXT_PUBLIC_HOST}/api/frames/explorer-analytics`
  });

  // Simple pie chart component
  const PieChart = ({ data }: { data: Record<string, number> }) => {
    const total = Object.values(data).reduce((sum, val) => sum + val, 0);
    let currentAngle = 0;
    
    const colors = {
      love: '#EF4444', interesting: '#3B82F6', no: '#6B7280',
      bronze: '#CD7F32', silver: '#C0C0C0', gold: '#FFD700', diamond: '#B9F2FF'
    };
    
    return (
      <div className="flex justify-center my-8">
        <div className="relative w-64 h-64">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {Object.entries(data).map(([key, value]) => {
              const percentage = (value / total) * 100;
              const startAngle = currentAngle;
              const endAngle = currentAngle + (percentage * 3.6);
              
              const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
              const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
              const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
              const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
              
              const largeArcFlag = percentage > 50 ? 1 : 0;
              const pathData = [
                `M 50 50`, `L ${x1} ${y1}`,
                `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`, `Z`
              ].join(' ');
              
              currentAngle = endAngle;
              
              return (
                <path
                  key={key}
                  d={pathData}
                  fill={colors[key as keyof typeof colors] || '#374151'}
                  stroke="#111827"
                  strokeWidth="0.5"
                />
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <>
      <Head>
        <title>CastDAO Analytics | Governance Insights</title>
        {frameMetaTags}
      </Head>

      <main className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">CastDAO Analytics</h1>
            <Link href="/explorer" className="px-4 py-2 bg-purple-600 rounded-md hover:bg-purple-700 transition">
              Back to Explorer
            </Link>
          </div>
          
          {/* Chart Selection Tabs */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-2 bg-gray-800 p-1 rounded-lg">
              <button
                onClick={() => setActiveChart('sentimentDistribution')}
                className={`px-4 py-2 rounded-md ${
                  activeChart === 'sentimentDistribution' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                Sentiment Analysis
              </button>
              <button
                onClick={() => setActiveChart('badgeDistribution')}
                className={`px-4 py-2 rounded-md ${
                  activeChart === 'badgeDistribution' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                Badge Distribution
              </button>
            </div>
          </div>

          {/* Chart Display */}
          <div className="bg-gray-800 rounded-lg p-6">
            {activeChart === 'sentimentDistribution' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Sentiment Distribution</h2>
                <p className="text-gray-400 mb-6">Distribution of sentiment reactions across all proposals</p>
                <PieChart data={mockData.sentimentDistribution} />
                <div className="flex justify-center space-x-8 mt-4">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
                    <span>🔥 Love it (45%)</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded-full mr-2"></div>
                    <span>💡 Interesting (35%)</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-gray-500 rounded-full mr-2"></div>
                    <span>💀 No (20%)</span>
                  </div>
                </div>
              </div>
            )}

            {activeChart === 'badgeDistribution' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Badge Distribution</h2>
                <p className="text-gray-400 mb-6">Distribution of badge levels across all users</p>
                <PieChart data={mockData.badgeDistribution} />
                <div className="flex justify-center flex-wrap gap-4 mt-4">
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: '#CD7F32' }}></div>
                    <span>🥉 Bronze (65%)</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: '#C0C0C0' }}></div>
                    <span>🥈 Silver (25%)</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: '#FFD700' }}></div>
                    <span>🥇 Gold (8%)</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: '#B9F2FF' }}></div>
                    <span>💎 Diamond (2%)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-gray-400 text-sm">Total DAOs</h3>
              <p className="text-3xl font-bold mt-2">68</p>
              <p className="text-green-500 text-sm mt-1">↑ 23.6% from last month</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-gray-400 text-sm">Active Proposals</h3>
              <p className="text-3xl font-bold mt-2">52</p>
              <p className="text-green-500 text-sm mt-1">↑ 30.0% from last month</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-gray-400 text-sm">Total Votes Cast</h3>
              <p className="text-3xl font-bold mt-2">2,450</p>
              <p className="text-green-500 text-sm mt-1">↑ 25.1% from last month</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-gray-400 text-sm">Avg. Participation Rate</h3>
              <p className="text-3xl font-bold mt-2">72%</p>
              <p className="text-green-500 text-sm mt-1">↑ 5.2% from last month</p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
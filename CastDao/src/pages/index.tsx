import Head from 'next/head';
import { generateFrameMetaTags } from '@/lib/frames';
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();
  const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
  
  // Generate frame meta tags for DAO creation
  const frameMetadata = {
    buttons: [
      { label: '🏗️ Create DAO', action: 'post', target: `${hostUrl}/create-dao` },
      { label: '🔍 Browse DAOs', action: 'post', target: `${hostUrl}/browse` }
    ],
    image: `${hostUrl}/api/og?type=home`,
    postUrl: `${hostUrl}/api/frames/home`,
    title: 'CastDAO - Social DAO Builder',
    description: 'Create and manage DAOs directly from Farcaster'
  };
  
  const frameTags = generateFrameMetaTags(frameMetadata);

  return (
    <>
      <Head>
        <title>CastDAO - Social DAO Builder</title>
        <meta name="description" content="Create and manage DAOs directly from Farcaster" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:image" content={`${hostUrl}/api/og?type=home`} />
        <div dangerouslySetInnerHTML={{ __html: frameTags }} />
      </Head>
      <main className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold text-purple-800 mb-4">CastDAO</h1>
            <p className="text-xl text-gray-600">Create and manage DAOs directly from Farcaster</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card hover:shadow-lg transition-shadow">
              <h2 className="text-2xl font-bold text-purple-700 mb-4">Create a DAO</h2>
              <p className="text-gray-600 mb-6">Start your own decentralized organization in seconds. No complex setup required.</p>
              <button 
                onClick={() => router.push('/create-dao')}
                className="btn btn-primary"
              >
                Create DAO
              </button>
            </div>
            
            <div className="card hover:shadow-lg transition-shadow">
              <h2 className="text-2xl font-bold text-purple-700 mb-4">Browse DAOs</h2>
              <p className="text-gray-600 mb-6">Explore existing DAOs, join communities, and participate in governance.</p>
              <button 
                onClick={() => router.push('/browse')}
                className="btn btn-primary"
              >
                Browse DAOs
              </button>
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <h2 className="text-2xl font-bold text-purple-700 mb-4">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="card">
                <div className="text-3xl mb-4">🏗️</div>
                <h3 className="text-xl font-semibold mb-2">Create</h3>
                <p className="text-gray-600">Create a DAO in seconds with just a name and description</p>
              </div>
              <div className="card">
                <div className="text-3xl mb-4">📝</div>
                <h3 className="text-xl font-semibold mb-2">Propose</h3>
                <p className="text-gray-600">Submit proposals for your community to vote on</p>
              </div>
              <div className="card">
                <div className="text-3xl mb-4">🗳️</div>
                <h3 className="text-xl font-semibold mb-2">Vote</h3>
                <p className="text-gray-600">Vote on proposals directly from Farcaster</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
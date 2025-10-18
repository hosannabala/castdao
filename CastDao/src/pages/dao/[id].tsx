import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import { DAO, Proposal } from '@/lib/supabase';
import { generateFrameMetaTags } from '@/lib/frames';

export default function DAODetail() {
  const router = useRouter();
  const { id } = router.query;
  const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
  
  const [dao, setDao] = useState<DAO | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      // Fetch DAO details
      axios.get(`/api/daos/${id}`)
        .then(res => {
          setDao(res.data);
          return axios.get(`/api/proposals?dao_id=${id}`);
        })
        .then(res => {
          setProposals(res.data);
          setLoading(false);
        })
        .catch(err => {
          setError('Failed to load DAO details');
          setLoading(false);
        });
    }
  }, [id]);

  // Generate frame meta tags for DAO detail
  const frameMetadata = dao ? {
    buttons: [
      { label: '📝 Create Proposal', action: 'post_redirect', target: `${hostUrl}/create-proposal?dao_id=${id}` },
      { label: '🔙 Back to DAOs', action: 'post_redirect', target: `${hostUrl}/browse` }
    ],
    image: `${hostUrl}/api/og?type=dao&name=${encodeURIComponent(dao.name)}&proposals=${proposals.length}`,
    postUrl: `${hostUrl}/api/frames/dao?id=${id}`,
    title: dao.name,
    description: dao.description
  } : {
    buttons: [
      { label: '🔙 Back to DAOs', action: 'post_redirect', target: `${hostUrl}/browse` }
    ],
    image: `${hostUrl}/api/og?type=loading`,
    postUrl: `${hostUrl}/api/frames/dao?id=${id}`,
    title: 'Loading DAO...',
    description: 'Please wait while we load the DAO details'
  };
  
  const frameTags = generateFrameMetaTags(frameMetadata);

  if (loading) {
    return (
      <>
        <Head>
          <title>Loading DAO - CastDAO</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/favicon.ico" />
          <div dangerouslySetInnerHTML={{ __html: frameTags }} />
        </Head>
        <main className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-xl">Loading DAO details...</p>
          </div>
        </main>
      </>
    );
  }

  if (error || !dao) {
    return (
      <>
        <Head>
          <title>Error - CastDAO</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <main className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-xl text-red-600">{error || 'DAO not found'}</p>
            <Link href="/" className="btn btn-primary mt-4 inline-block">
              Back to Home
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{dao.name} - CastDAO</title>
        <meta name="description" content={dao.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:image" content={`${hostUrl}/api/og?type=dao&name=${encodeURIComponent(dao.name)}&proposals=${proposals.length}`} />
        <div dangerouslySetInnerHTML={{ __html: frameTags }} />
      </Head>
      <main className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Link href="/browse" className="text-purple-600 hover:text-purple-800">
              ← Back to DAOs
            </Link>
          </div>
          
          <div className="card mb-8">
            <div className="flex items-center mb-4">
              {dao.logo_url ? (
                <img 
                  src={dao.logo_url} 
                  alt={dao.name} 
                  className="w-16 h-16 rounded-full mr-4"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mr-4">
                  <span className="text-2xl text-purple-700">{dao.name.charAt(0)}</span>
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-purple-800">{dao.name}</h1>
                <p className="text-gray-500">Created {new Date(dao.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">{dao.description}</p>
            
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Creator FID: {dao.creator_fid}
              </div>
              <Link 
                href={`/create-proposal?dao_id=${dao.id}`}
                className="btn btn-primary"
              >
                Create Proposal
              </Link>
            </div>
          </div>
          
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-purple-800 mb-4">Proposals</h2>
            
            {proposals.length === 0 ? (
              <div className="card text-center py-8">
                <p className="text-gray-500 mb-4">No proposals yet</p>
                <Link 
                  href={`/create-proposal?dao_id=${dao.id}`}
                  className="btn btn-primary"
                >
                  Create the First Proposal
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {proposals.map(proposal => {
                  const totalVotes = proposal.yes_votes + proposal.no_votes;
                  const yesPercentage = totalVotes > 0 ? Math.round((proposal.yes_votes / totalVotes) * 100) : 0;
                  const isExpired = new Date(proposal.expires_at) < new Date();
                  const status = isExpired 
                    ? (yesPercentage > 50 ? 'Passed' : 'Rejected')
                    : 'Active';
                  
                  return (
                    <div key={proposal.id} className="card hover:shadow-lg transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-semibold text-purple-700">{proposal.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          status === 'Active' ? 'bg-blue-100 text-blue-800' :
                          status === 'Passed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {status}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-4">
                        {proposal.description.length > 100 
                          ? proposal.description.substring(0, 100) + '...' 
                          : proposal.description}
                      </p>
                      
                      <div className="mb-4">
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500" 
                            style={{ width: `${yesPercentage}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-sm text-gray-500 mt-1">
                          <span>{proposal.yes_votes} Yes</span>
                          <span>{proposal.no_votes} No</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-500">
                          {isExpired 
                            ? `Ended ${new Date(proposal.expires_at).toLocaleDateString()}`
                            : `Ends ${new Date(proposal.expires_at).toLocaleDateString()}`}
                        </div>
                        <Link 
                          href={`/proposal/${proposal.id}`}
                          className="btn btn-secondary"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
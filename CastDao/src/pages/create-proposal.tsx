import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { generateFrameMetaTags } from '@/lib/frames';
import axios from 'axios';
import { DAO } from '@/lib/supabase';

export default function CreateProposal() {
  const router = useRouter();
  const { dao_id } = router.query;
  const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dao, setDao] = useState<DAO | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (dao_id) {
      // Fetch DAO details
      axios.get(`/api/daos/${dao_id}`)
        .then(res => setDao(res.data))
        .catch(err => setError('Failed to load DAO details'));
    }
  }, [dao_id]);

  // Generate frame meta tags for proposal creation
  const frameMetadata = {
    buttons: [
      { label: '📝 Create Proposal', action: 'post', target: `${hostUrl}/api/frames/create-proposal` },
      { label: '🔙 Back', action: 'post', target: dao_id ? `${hostUrl}/dao/${dao_id}` : `${hostUrl}` }
    ],
    image: `${hostUrl}/api/og?type=create-proposal&dao=${dao?.name || 'DAO'}`,
    postUrl: `${hostUrl}/api/frames/create-proposal`,
    title: `Create a Proposal for ${dao?.name || 'DAO'}`,
    description: 'Submit a new proposal for your community to vote on'
  };
  
  const frameTags = generateFrameMetaTags(frameMetadata);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // For demo purposes, we'll use a hardcoded FID
      // In a real app, this would come from Farcaster authentication
      const proposer_fid = 1234; 

      const response = await axios.post('/api/proposals', {
        dao_id,
        title,
        description,
        proposer_fid
      });

      router.push(`/proposal/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create proposal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create Proposal - CastDAO</title>
        <meta name="description" content="Create a new proposal on CastDAO" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:image" content={`${hostUrl}/api/og?type=create-proposal&dao=${dao?.name || 'DAO'}`} />
        <div dangerouslySetInnerHTML={{ __html: frameTags }} />
      </Head>
      <main className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-purple-800">Create a Proposal</h1>
            {dao && <p className="text-gray-600 mt-2">For {dao.name}</p>}
          </div>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="card">
            <div className="mb-4">
              <label htmlFor="title" className="block text-gray-700 font-medium mb-2">
                Proposal Title *
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input"
                placeholder="What do you want to propose?"
                required
              />
            </div>
            
            <div className="mb-6">
              <label htmlFor="description" className="block text-gray-700 font-medium mb-2">
                Description *
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input min-h-[150px]"
                placeholder="Provide details about your proposal..."
                required
              />
            </div>
            
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting || !dao_id}
              >
                {isSubmitting ? 'Creating...' : 'Create Proposal'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
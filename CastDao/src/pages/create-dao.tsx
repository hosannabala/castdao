import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { generateFrameMetaTags } from '@/lib/frames';
import axios from 'axios';

export default function CreateDAO() {
  const router = useRouter();
  const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Generate frame meta tags for DAO creation
  const frameMetadata = {
    buttons: [
      { label: '✅ Create DAO', action: 'post', target: `${hostUrl}/api/frames/create-dao` },
      { label: '🔙 Back', action: 'post', target: `${hostUrl}` }
    ],
    image: `${hostUrl}/api/og?type=create-dao`,
    postUrl: `${hostUrl}/api/frames/create-dao`,
    title: 'Create a new DAO on CastDAO',
    description: 'Fill in the details to create your social DAO'
  };
  
  const frameTags = generateFrameMetaTags(frameMetadata);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // For demo purposes, we'll use a hardcoded FID
      // In a real app, this would come from Farcaster authentication
      const creator_fid = 1234; 

      const response = await axios.post('/api/daos', {
        name,
        description,
        logo_url: logoUrl,
        creator_fid
      });

      router.push(`/dao/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create DAO');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Create DAO - CastDAO</title>
        <meta name="description" content="Create a new DAO on CastDAO" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <meta property="og:image" content={`${hostUrl}/api/og?type=create-dao`} />
        <div dangerouslySetInnerHTML={{ __html: frameTags }} />
      </Head>
      <main className="min-h-screen bg-gradient-to-b from-purple-50 to-white p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-purple-800">Create a DAO</h1>
            <p className="text-gray-600 mt-2">Fill in the details to create your social DAO</p>
          </div>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="card">
            <div className="mb-4">
              <label htmlFor="name" className="block text-gray-700 font-medium mb-2">
                DAO Name *
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                placeholder="My Awesome DAO"
                required
              />
            </div>
            
            <div className="mb-4">
              <label htmlFor="description" className="block text-gray-700 font-medium mb-2">
                Description *
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input min-h-[100px]"
                placeholder="What is your DAO about?"
                required
              />
            </div>
            
            <div className="mb-6">
              <label htmlFor="logoUrl" className="block text-gray-700 font-medium mb-2">
                Logo URL (optional)
              </label>
              <input
                type="url"
                id="logoUrl"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="input"
                placeholder="https://example.com/logo.png"
              />
            </div>
            
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create DAO'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
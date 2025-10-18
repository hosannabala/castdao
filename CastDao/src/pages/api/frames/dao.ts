import { NextApiRequest, NextApiResponse } from 'next';
import { getFrameMetadata } from '@coinbase/onchainkit';

// Define base URL for production or development
const BASE_URL = process.env.VERCEL_URL 
  ? `https://${process.env.VERCEL_URL}` 
  : 'http://localhost:3000';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Extract frame data from request
  const { daoId, action } = req.query;
  const fid = req.query.fid ? Number(req.query.fid) : undefined;
  
  if (req.method === 'GET') {
    // Generate frame metadata based on the current state
    const frameMetadata = getFrameMetadata({
      buttons: [
        {
          label: 'View Proposals',
          action: 'post',
        },
        {
          label: 'Join DAO',
          action: 'post',
        },
        {
          label: 'Create Proposal',
          action: 'post_redirect',
        },
        {
          label: 'View Web',
          action: 'link',
        },
      ],
      image: {
        src: `${BASE_URL}/api/og?type=dao&dao=${daoId}`,
        aspectRatio: '1.91:1',
      },
      postUrl: `${BASE_URL}/api/frames/dao?daoId=${daoId}`,
      state: {
        daoId: daoId as string,
      },
    });

    // Return HTML with frame metadata
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          ${frameMetadata}
          <meta property="og:title" content="CastDAO" />
          <meta property="og:description" content="Decentralized governance for Farcaster communities" />
        </head>
        <body>
          <h1>CastDAO Frame</h1>
          <p>This is a Farcaster Frame for CastDAO.</p>
        </body>
      </html>
    `);
  } else if (req.method === 'POST') {
    try {
      // Parse the Farcaster frame data
      const { untrustedData, trustedData } = req.body;
      const buttonIndex = untrustedData?.buttonIndex || 0;
      const fid = untrustedData?.fid;
      
      // Handle different button actions
      switch (buttonIndex) {
        case 1: // View Proposals
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'Active Proposals',
                  action: 'post',
                },
                {
                  label: 'Completed Proposals',
                  action: 'post',
                },
                {
                  label: 'Back to DAO',
                  action: 'post',
                },
                {
                  label: 'View Web',
                  action: 'link',
                },
              ],
              image: {
                src: `${BASE_URL}/api/og?type=dao&dao=${daoId}&mode=proposals`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/dao-proposals?daoId=${daoId}`,
            }),
          });
          
        case 2: // Join DAO
          // In a real app, we would update the database here
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'View Proposals',
                  action: 'post',
                },
                {
                  label: 'Leave DAO',
                  action: 'post',
                },
                {
                  label: 'Create Proposal',
                  action: 'post_redirect',
                },
                {
                  label: 'View Web',
                  action: 'link',
                },
              ],
              image: {
                src: `${BASE_URL}/api/og?type=dao&dao=${daoId}&joined=true`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/dao?daoId=${daoId}&joined=true`,
            }),
          });
          
        case 3: // Create Proposal
          // Redirect to the web app for creating a proposal
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'View Proposals',
                  action: 'post',
                },
                {
                  label: 'Join DAO',
                  action: 'post',
                },
                {
                  label: 'Create Proposal',
                  action: 'post_redirect',
                },
                {
                  label: 'View Web',
                  action: 'link',
                },
              ],
              image: {
                src: `${BASE_URL}/api/og?type=dao&dao=${daoId}`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/dao?daoId=${daoId}`,
            }),
            redirectUrl: `${BASE_URL}/dao/${daoId}/create-proposal`,
          });
          
        case 4: // View Web
          // This is handled by the client
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'View Proposals',
                  action: 'post',
                },
                {
                  label: 'Join DAO',
                  action: 'post',
                },
                {
                  label: 'Create Proposal',
                  action: 'post_redirect',
                },
                {
                  label: 'View Web',
                  action: 'link',
                },
              ],
              image: {
                src: `${BASE_URL}/api/og?type=dao&dao=${daoId}`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/dao?daoId=${daoId}`,
            }),
            link: `${BASE_URL}/dao/${daoId}`,
          });
          
        default:
          return res.status(400).json({ error: 'Invalid button index' });
      }
    } catch (error) {
      console.error('Error processing frame action:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    // Method not allowed
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}
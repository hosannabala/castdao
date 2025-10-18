import { NextApiRequest, NextApiResponse } from 'next';
import { getFrameMetadata } from '@coinbase/onchainkit';
import { createCanvas, loadImage, registerFont } from 'canvas';

// Define base URL for production or development
const BASE_URL = process.env.VERCEL_URL 
  ? `https://${process.env.VERCEL_URL}` 
  : 'http://localhost:3000';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Extract frame data from request
  const { proposalId, daoId, page = '1', action } = req.query;
  const fid = req.query.fid ? Number(req.query.fid) : undefined;
  
  // Default page size
  const pageSize = 5;
  const currentPage = parseInt(page as string, 10);
  
  if (req.method === 'GET') {
    // Generate frame metadata based on the current state
    const frameMetadata = getFrameMetadata({
      buttons: [
        {
          label: 'View More Comments',
          action: 'post',
        },
        {
          label: 'Add Comment',
          action: 'post_redirect',
        },
        {
          label: 'Back to Proposal',
          action: 'post',
        },
      ],
      image: {
        src: `${BASE_URL}/api/frames/discussion-image?proposalId=${proposalId}&page=${currentPage}`,
        aspectRatio: '1.91:1',
      },
      postUrl: `${BASE_URL}/api/frames/discussion?proposalId=${proposalId}&daoId=${daoId}&page=${currentPage}`,
    });

    // Return HTML with frame metadata
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          ${frameMetadata}
          <meta property="og:title" content="CastDAO Discussion" />
          <meta property="og:description" content="Join the discussion on this proposal" />
        </head>
        <body>
          <h1>CastDAO Discussion Frame</h1>
          <p>This is a Farcaster Frame for CastDAO discussions.</p>
        </body>
      </html>
    `);
  } else if (req.method === 'POST') {
    try {
      // Parse the Farcaster frame data
      const { untrustedData } = req.body;
      const buttonIndex = untrustedData?.buttonIndex || 0;
      const fid = untrustedData?.fid;
      
      // Handle different button actions
      switch (buttonIndex) {
        case 1: // View More Comments
          // Increment page number for pagination
          const nextPage = currentPage + 1;
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'View More Comments',
                  action: 'post',
                },
                {
                  label: 'Add Comment',
                  action: 'post_redirect',
                },
                {
                  label: 'Back to Proposal',
                  action: 'post',
                },
              ],
              image: {
                src: `${BASE_URL}/api/frames/discussion-image?proposalId=${proposalId}&page=${nextPage}`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/discussion?proposalId=${proposalId}&daoId=${daoId}&page=${nextPage}`,
            }),
          });
          
        case 2: // Add Comment
          // Redirect to the web app for adding a comment
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'View More Comments',
                  action: 'post',
                },
                {
                  label: 'Add Comment',
                  action: 'post_redirect',
                },
                {
                  label: 'Back to Proposal',
                  action: 'post',
                },
              ],
              image: {
                src: `${BASE_URL}/api/frames/discussion-image?proposalId=${proposalId}&page=${currentPage}`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/discussion?proposalId=${proposalId}&daoId=${daoId}&page=${currentPage}`,
            }),
            redirectUrl: `${BASE_URL}/dao/${daoId}/proposal/${proposalId}?comment=true`,
          });
          
        case 3: // Back to Proposal
          // Return to the proposal frame
          return res.status(200).json({
            frameMetadata: getFrameMetadata({
              buttons: [
                {
                  label: 'Vote Yes',
                  action: 'post',
                },
                {
                  label: 'Vote No',
                  action: 'post',
                },
                {
                  label: 'View Discussion',
                  action: 'post',
                },
                {
                  label: 'View Web',
                  action: 'link',
                },
              ],
              image: {
                src: `${BASE_URL}/api/og?type=proposal&proposal=${proposalId}&dao=${daoId}`,
                aspectRatio: '1.91:1',
              },
              postUrl: `${BASE_URL}/api/frames/proposal?proposalId=${proposalId}&daoId=${daoId}`,
            }),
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
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';
import { validateFrameSignature } from '@/lib/frames';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // In a real implementation, we would validate the frame signature
    // For MVP, we'll use a simplified approach
    const trustedData = req.body?.trustedData?.messageBytes 
      ? JSON.parse(Buffer.from(req.body.trustedData.messageBytes, 'base64').toString())
      : null;
    
    const { isValid, fid } = validateFrameSignature(trustedData);
    
    if (!isValid || !fid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Extract DAO details from the frame action
    const { untrustedData } = req.body;
    const inputText = untrustedData?.inputText || '';
    
    // Parse input text in format "DAO Name | Description"
    const [name, description] = inputText.split('|').map(part => part.trim());
    
    if (!name || !description) {
      // Return a frame response asking for proper input
      const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
      
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta property="fc:frame" content="vNext" />
            <meta property="fc:frame:image" content="${hostUrl}/api/og?type=error&message=Please provide both name and description" />
            <meta property="fc:frame:button:1" content="Try Again" />
            <meta property="fc:frame:button:1:action" content="post" />
            <meta property="fc:frame:button:1:target" content="${hostUrl}/create-dao" />
            <meta property="fc:frame:post_url" content="${hostUrl}/api/frames/create-dao" />
            <meta property="og:title" content="Error Creating DAO" />
          </head>
          <body>
            <p>Please provide both name and description in format "DAO Name | Description"</p>
          </body>
        </html>
      `);
    }

    // Create the DAO
    const { data: dao, error } = await supabase
      .from('daos')
      .insert({
        name,
        description,
        creator_fid: fid,
        // For MVP, we'll simulate a contract address
        contract_address: `0x${Math.random().toString(16).substring(2, 42)}`,
      })
      .select()
      .single();

    if (error) throw error;

    // Return a success frame
    const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
    
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${hostUrl}/api/og?type=dao-created&name=${encodeURIComponent(name)}" />
          <meta property="fc:frame:button:1" content="View DAO" />
          <meta property="fc:frame:button:1:action" content="post_redirect" />
          <meta property="fc:frame:button:1:target" content="${hostUrl}/dao/${dao.id}" />
          <meta property="fc:frame:button:2" content="Create Proposal" />
          <meta property="fc:frame:button:2:action" content="post" />
          <meta property="fc:frame:button:2:target" content="${hostUrl}/api/frames/create-proposal?dao_id=${dao.id}" />
          <meta property="og:title" content="DAO Created Successfully" />
        </head>
        <body>
          <p>DAO "${name}" created successfully!</p>
        </body>
      </html>
    `);
  } catch (error: any) {
    console.error('Error creating DAO:', error);
    
    const hostUrl = process.env.NEXT_PUBLIC_HOST_URL || 'http://localhost:3000';
    
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta property="fc:frame" content="vNext" />
          <meta property="fc:frame:image" content="${hostUrl}/api/og?type=error&message=${encodeURIComponent('Failed to create DAO')}" />
          <meta property="fc:frame:button:1" content="Try Again" />
          <meta property="fc:frame:button:1:action" content="post" />
          <meta property="fc:frame:button:1:target" content="${hostUrl}/create-dao" />
          <meta property="og:title" content="Error Creating DAO" />
        </head>
        <body>
          <p>Error: ${error.message}</p>
        </body>
      </html>
    `);
  }
}
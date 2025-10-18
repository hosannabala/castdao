import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    // Create a new proposal
    const { dao_id, title, description, proposer_fid } = req.body;
    
    if (!dao_id || !title || !description || !proposer_fid) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Set expiration date to 3 days from now
    const expires_at = new Date();
    expires_at.setDate(expires_at.getDate() + 3);

    try {
      const { data, error } = await supabase
        .from('proposals')
        .insert({
          dao_id,
          title,
          description,
          proposer_fid,
          expires_at: expires_at.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  } else if (req.method === 'GET') {
    // Get proposals, optionally filtered by DAO
    const { dao_id } = req.query;
    
    try {
      let query = supabase
        .from('proposals')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (dao_id) {
        query = query.eq('dao_id', dao_id);
      }
      
      const { data, error } = await query;

      if (error) throw error;

      return res.status(200).json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
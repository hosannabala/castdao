import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    // Create a new DAO
    const { name, description, logo_url, creator_fid } = req.body;

    if (!name || !description || !creator_fid) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const { data, error } = await supabase
        .from('daos')
        .insert({
          name,
          description,
          logo_url,
          creator_fid,
          // For MVP, we'll simulate a contract address
          contract_address: `0x${Math.random().toString(16).substring(2, 42)}`,
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  } else if (req.method === 'GET') {
    // Get all DAOs
    try {
      const { data, error } = await supabase
        .from('daos')
        .select('*')
        .order('created_at', { ascending: false });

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
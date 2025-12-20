// pages/api/chat/subject/[subject].ts
import { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin } from '@/lib/supabase';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { subject } = req.query;
  const { userId, userRole } = req.body;

  if (req.method === 'GET') {
    let query = supabaseAdmin
      .from('messages')
      .select('*')
      .eq('subject', subject);

    // Teachers only see messages for their subject
    if (userRole === 'teacher') {
      query = query.or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
    }

    const { data, error } = await query.order('created_at', { ascending: true });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json(data);
  }

  res.setHeader('Allow', ['GET']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
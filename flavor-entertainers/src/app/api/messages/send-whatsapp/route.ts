import { NextRequest } from 'next/server';
import { rateLimit } from '@/lib/rateLimit';
import { sendWhatsApp } from '@/lib/whatsapp';
import { supabaseAdmin } from '@/lib/supabaseServer';

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 'general');
  if (limited) return limited;
  const { booking_id, to, text } = await req.json();
  if (!booking_id || !to || !text) {
    return new Response(
      JSON.stringify({ error: 'booking_id, to, text required' }),
      { status: 400 }
    );
  }
  const res = await sendWhatsApp(to, text);
  await supabaseAdmin.from('messages').insert({
    booking_id,
    sender_type: 'system',
    receiver_type: 'performer',
    message_type: 'whatsapp',
    content: { to, text, res },
    status: 'sent',
    sent_at: new Date().toISOString(),
  });
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}
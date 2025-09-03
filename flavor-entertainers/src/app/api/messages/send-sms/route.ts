import { NextRequest } from 'next/server';
import { rateLimit } from '@/lib/rateLimit';
import { sendSMS } from '@/lib/sms';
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
  const sid = await sendSMS(to, text);
  await supabaseAdmin.from('messages').insert({
    booking_id,
    sender_type: 'system',
    receiver_type: 'customer',
    message_type: 'sms',
    content: { to, text, sid },
    status: 'sent',
    sent_at: new Date().toISOString(),
  });
  return new Response(JSON.stringify({ ok: true, sid }), { status: 200 });
}
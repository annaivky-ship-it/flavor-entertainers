import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';
import { rateLimit } from '@/lib/rateLimit';

const VALID = new Set(['preparing', 'en route', 'arrived', 'completed']);

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 'general');
  if (limited) return limited;
  const { booking_id, status, eta_minutes, note, customer_phone } =
    await req.json();
  if (!booking_id || !VALID.has(status)) {
    return new Response(
      JSON.stringify({ error: 'Invalid status' }),
      { status: 400 }
    );
  }
  // If completed: update booking status
  if (status === 'completed') {
    await supabaseAdmin
      .from('bookings')
      .update({ status })
      .eq('id', booking_id);
  }
  // Notify customer via SMS if phone provided
  if (customer_phone) {
    const message =
      status === 'en route'
        ? `Update: Your performer is en route. ETA ~${eta_minutes || 15} minutes.`
        : status === 'arrived'
        ? `Update: Your performer has arrived.`
        : status === 'completed'
        ? `Thanks! Your service is now complete.`
        : `Update: Your performer is preparing.`;
    // call internal SMS endpoint
    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/messages/send-sms`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ booking_id, to: customer_phone, text: message }),
    });
  }
  // Insert message record (note)
  await supabaseAdmin.from('messages').insert({
    booking_id,
    sender_type: 'performer',
    receiver_type: 'customer',
    message_type: 'note',
    content: { status, eta_minutes, note },
    status: 'sent',
    sent_at: new Date().toISOString(),
  });
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}
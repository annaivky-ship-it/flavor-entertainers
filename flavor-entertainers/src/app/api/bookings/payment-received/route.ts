import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  const limited = rateLimit(request, 'general');
  if (limited) return limited;
  const { booking_id, payment_reference } = await request.json();
  if (!booking_id || !payment_reference) {
    return new Response(
      JSON.stringify({ error: 'booking_id and payment_reference required' }),
      { status: 400 }
    );
  }
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .update({
      status: 'confirmed',
      payment_reference,
      payment_verified_at: new Date().toISOString(),
    })
    .eq('id', booking_id)
    .select('id, booking_reference')
    .single();
  if (error || !data) {
    return new Response(
      JSON.stringify({ error: error?.message || 'Update failed' }),
      { status: 500 }
    );
  }
  return new Response(
    JSON.stringify({ ok: true, booking_id: data.id, booking_reference: data.booking_reference }),
    { status: 200 }
  );
}
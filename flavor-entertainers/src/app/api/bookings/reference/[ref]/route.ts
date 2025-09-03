import { supabaseAdmin } from '@/lib/supabaseServer';

export async function GET(
  _req: Request,
  { params }: { params: { ref: string } }
) {
  const ref = decodeURIComponent(params.ref);
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select(
      'id, booking_reference, status, event_date, duration_minutes, performer_id, service_id, payment_verified_at'
    )
    .eq('booking_reference', ref)
    .single();

  if (error || !data) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(JSON.stringify(data), { status: 200 });
}
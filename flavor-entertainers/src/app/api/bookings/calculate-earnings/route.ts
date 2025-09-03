import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';
import { calcEarnings } from '@/lib/pricing';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 'general');
  if (limited) return limited;
  const { booking_id } = await req.json();
  if (!booking_id) {
    return new Response(
      JSON.stringify({ error: 'booking_id required' }),
      { status: 400 }
    );
  }
  const { data: b } = await supabaseAdmin
    .from('bookings')
    .select('id, total_price_cents, performer_id')
    .eq('id', booking_id)
    .single();
  const { data: p } = await supabaseAdmin
    .from('performers')
    .select('hourly_rate_cents')
    .eq('id', b?.performer_id)
    .single();
  const { data: exts } = await supabaseAdmin
    .from('service_extensions')
    .select('duration_minutes, approved')
    .eq('booking_id', booking_id);
  const approvedMinutes = (exts || [])
    .filter((e: any) => e.approved)
    .reduce((a: number, e: any) => a + (e.duration_minutes || 0), 0);
  const calc = calcEarnings({
    basePriceCents: b!.total_price_cents,
    extensionMinutes: approvedMinutes,
    hourlyRateCents: p?.hourly_rate_cents || 17000,
  });
  await supabaseAdmin.from('performer_earnings').upsert(
    {
      booking_id,
      performer_id: b!.performer_id,
      base_service_fee_cents: calc.performer.basePerformer,
      extension_fee_cents: calc.performer.extFee,
      total_earnings_cents: calc.performer.totalPerformer,
      referral_fee_cents: calc.performer.referral,
      net_payment_cents: calc.performer.net,
    },
    { onConflict: 'booking_id' } as any
  );
  return new Response(JSON.stringify({ ok: true, calc }), { status: 200 });
}
import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';
import { rateLimit } from '@/lib/rateLimit';
import { calcEarnings } from '@/lib/pricing';

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, 'general');
  if (limited) return limited;
  const { booking_id, duration_minutes, customer_payment_method, notes } =
    await req.json();
  if (!booking_id || !duration_minutes || !customer_payment_method) {
    return new Response(
      JSON.stringify({ error: 'Missing fields' }),
      { status: 400 }
    );
  }
  // Fetch booking & performer for pricing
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
  const hourly = p?.hourly_rate_cents || 17000;
  const extRate = Math.round((hourly * 1.5) / 60 * duration_minutes);
  const { data: ext, error } = await supabaseAdmin
    .from('service_extensions')
    .insert({
      booking_id,
      duration_minutes,
      total_fee_cents: extRate,
      customer_payment_method,
      notes,
    })
    .select('id, total_fee_cents')
    .single();
  if (error || !ext) {
    return new Response(
      JSON.stringify({ error: error?.message || 'Insert failed' }),
      { status: 500 }
    );
  }
  // Recompute earnings summary (not yet approved)
  const calc = calcEarnings({
    basePriceCents: b!.total_price_cents,
    extensionMinutes: duration_minutes,
    hourlyRateCents: hourly,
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
  return new Response(
    JSON.stringify({ ok: true, extension_id: ext.id, extension_fee_cents: ext.total_fee_cents }),
    { status: 200 }
  );
}
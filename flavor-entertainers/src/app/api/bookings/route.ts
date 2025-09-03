import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';
import { encryptPII } from '@/lib/encryption';
import { buildPayIdInstruction } from '@/lib/payid';
import { rateLimit } from '@/lib/rateLimit';

function genRef() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString().slice(2, 6);
  return `${y}${m}${d}-${rand}`;
}

export async function POST(request: NextRequest) {
  const limited = rateLimit(request, 'bookings');
  if (limited) return limited;

  let body: any = null;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
    });
  }

  const {
    service_id,
    event_date,
    duration_minutes,
    customer_name,
    customer_email,
    customer_phone,
    venue_address,
    special_requests,
    total_price_cents,
  } = body || {};

  if (
    !service_id ||
    !event_date ||
    !customer_name ||
    !customer_email ||
    !customer_phone ||
    !total_price_cents
  ) {
    return new Response(
      JSON.stringify({ error: 'Missing required fields' }),
      { status: 400 }
    );
  }

  const booking_reference = `FE-${genRef()}`;

  const { data, error } = await supabaseAdmin
    .from('bookings')
    .insert({
      service_id,
      customer_name_encrypted: encryptPII(customer_name),
      customer_email_encrypted: encryptPII(customer_email),
      customer_phone_encrypted: encryptPII(customer_phone),
      venue_address_encrypted: venue_address
        ? encryptPII(venue_address)
        : null,
      special_requests_encrypted: special_requests
        ? encryptPII(special_requests)
        : null,
      event_date: new Date(event_date).toISOString(),
      duration_minutes: duration_minutes || null,
      total_price_cents,
      booking_reference,
    })
    .select('id, booking_reference')
    .single();

  if (error || !data) {
    return new Response(
      JSON.stringify({ error: error?.message || 'Insert failed' }),
      { status: 500 }
    );
  }

  const pay = buildPayIdInstruction(
    total_price_cents,
    data.booking_reference.replace(/^FE-/, '')
  );
  return new Response(
    JSON.stringify({
      booking_id: data.id,
      booking_reference: data.booking_reference,
      payid: pay,
    }),
    { status: 200 }
  );
}
import { supabaseAdmin } from '@/lib/supabaseServer';
import Link from 'next/link';

async function getData(ref: string) {
  const { data } = await supabaseAdmin
    .from('bookings')
    .select(
      'id, booking_reference, status, event_date, duration_minutes, performer_id, service_id, payment_verified_at'
    )
    .eq('booking_reference', ref)
    .single();
  return data as any;
}

export default async function Track({ params }: { params: { ref: string } }) {
  const data = await getData(decodeURIComponent(params.ref));
  if (!data) return <div className="p-6">Not found</div>;
  return (
    <div className="max-w-xl mx-auto p-4 space-y-3">
      <h1 className="text-xl font-bold">Booking {data.booking_reference}</h1>
      <p>
        Status: <b className="capitalize">{data.status}</b>
      </p>
      <p>Event: {new Date(data.event_date).toLocaleString()}</p>
      {data.payment_verified_at ? (
        <p>Payment verified ✅</p>
      ) : (
        <p>Awaiting payment verification</p>
      )}
      <Link className="text-sm underline" href="/">
        Back to services
      </Link>
    </div>
  );
}
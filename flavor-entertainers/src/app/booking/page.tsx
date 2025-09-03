"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import CopyButton from '@/components/CopyButton';

export default function BookingPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const service_id = sp.get('service_id') || '';
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState<any>(null);

  async function submit(e: any) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.target);
    const payload: any = Object.fromEntries(form.entries());
    payload.service_id = service_id;
    payload.total_price_cents = parseInt(
      String(payload.total_price_cents || '0'),
      10
    );
    const r = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const j = await r.json();
    setResp(j);
    setLoading(false);
  }

  if (resp?.payid) {
    const ref = resp.booking_reference;
    return (
      <div className="max-w-xl mx-auto p-4 space-y-4">
        <h2 className="text-xl font-bold">Almost done!</h2>
        <p>
          Use the PayID details below. Once paid, we’ll confirm via SMS.
        </p>
        <div className="rounded-xl border p-4 space-y-2">
          <div>
            Business: <b>{resp.payid.business}</b>
          </div>
          <div>
            PayID: <b>{resp.payid.payid}</b>{' '}
            <CopyButton value={resp.payid.payid} />
          </div>
          <div>
            Amount: <b>${resp.payid.amount}</b>
          </div>
          <div>
            Reference: <b>{resp.payid.reference}</b>{' '}
            <CopyButton value={resp.payid.reference} />
          </div>
        </div>
        <ol className="list-decimal pl-6 text-sm">
          {resp.payid.steps.map((s: string, i: number) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <button
          className="rounded-xl bg-black text-white px-4 py-2"
          onClick={() => router.push(`/booking/confirmed?ref=${ref}`)}
        >
          Continue
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="max-w-xl mx-auto p-4 space-y-3"
    >
      <h1 className="text-2xl font-bold">Booking details</h1>
      {/* event */}
      <label className="block">
        Event date/time
        <input
          name="event_date"
          type="datetime-local"
          required
          className="mt-1 w-full border rounded-xl p-2"
        />
      </label>
      <label className="block">
        Duration (minutes)
        <input
          name="duration_minutes"
          type="number"
          min={15}
          step={15}
          className="mt-1 w-full border rounded-xl p-2"
        />
      </label>
      {/* customer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block">
          Name
          <input
            name="customer_name"
            required
            className="mt-1 w-full border rounded-xl p-2"
          />
        </label>
        <label className="block">
          Email
          <input
            name="customer_email"
            type="email"
            required
            className="mt-1 w-full border rounded-xl p-2"
          />
        </label>
      </div>
      <label className="block">
        Phone
        <input
          name="customer_phone"
          required
          className="mt-1 w-full border rounded-xl p-2"
        />
      </label>
      <label className="block">
        Venue address
        <input
          name="venue_address"
          className="mt-1 w-full border rounded-xl p-2"
        />
      </label>
      <label className="block">
        Special requests
        <textarea
          name="special_requests"
          rows={3}
          className="mt-1 w-full border rounded-xl p-2"
        />
      </label>
      <label className="block">
        Quoted total (cents)
        <input
          name="total_price_cents"
          type="number"
          min={0}
          required
          className="mt-1 w-full border rounded-xl p-2"
        />
      </label>
      <button
        disabled={loading}
        className="rounded-xl bg-black text-white px-4 py-2"
      >
        {loading ? 'Submitting…' : 'Submit & Get PayID'}
      </button>
    </form>
  );
}
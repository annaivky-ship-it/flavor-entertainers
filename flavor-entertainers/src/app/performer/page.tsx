"use client";

import { useState } from 'react';

export default function Performer() {
  const [bookingId, setBookingId] = useState('');
  const [status, setStatus] = useState('preparing');
  const [eta, setEta] = useState(15);
  const [note, setNote] = useState('');

  async function update() {
    await fetch('/api/performer/eta-update', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        booking_id: bookingId,
        status,
        eta_minutes: eta,
      }),
    });
    alert('Updated');
  }

  async function addExtension() {
    const minutes = parseInt(
      prompt('Extension minutes? 10/15/20/30/45/60') || '0',
      10
    );
    if (!minutes) return;
    await fetch('/api/performer/log-extension', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        booking_id: bookingId,
        duration_minutes: minutes,
        customer_payment_method: 'payid',
        notes: note,
      }),
    });
    alert('Logged');
  }

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold">Performer Portal</h1>
      <input
        className="w-full border rounded-xl p-2"
        placeholder="Booking ID"
        value={bookingId}
        onChange={(e) => setBookingId(e.target.value)}
      />
      <div className="flex gap-2">
        <select
          className="border rounded-xl p-2 flex-1"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>preparing</option>
          <option>en route</option>
          <option>arrived</option>
          <option>completed</option>
        </select>
        <select
          className="border rounded-xl p-2"
          value={eta}
          onChange={(e) => setEta(parseInt(e.target.value))}
        >
          {[10, 15, 20, 30, 45, 60].map((m) => (
            <option key={m} value={m}>
              {m}m
            </option>
          ))}
        </select>
      </div>
      <textarea
        className="w-full border rounded-xl p-2"
        placeholder="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="flex gap-2">
        <button
          className="bg-black text-white rounded-xl px-3 py-2"
          onClick={update}
        >
          Update ETA
        </button>
        <button
          className="border rounded-xl px-3 py-2"
          onClick={addExtension}
        >
          Log Extension
        </button>
      </div>
    </div>
  );
}
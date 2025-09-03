"use client";

import { useSearchParams, useRouter } from 'next/navigation';

export default function Confirmed() {
  const sp = useSearchParams();
  const ref = sp.get('ref');
  const router = useRouter();
  return (
    <div className="max-w-xl mx-auto p-4 space-y-3">
      <h1 className="text-2xl font-bold">Thanks!</h1>
      <p>
        Your booking reference is <b>{ref}</b>. We’ll text you when payment
        is verified.
      </p>
      <button
        className="rounded-xl bg-black text-white px-4 py-2"
        onClick={() => router.push(`/track/${ref}`)}
      >
        Track booking
      </button>
    </div>
  );
}
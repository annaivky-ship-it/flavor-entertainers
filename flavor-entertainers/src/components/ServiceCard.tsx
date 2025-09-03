"use client";

import Link from 'next/link';

export default function ServiceCard({ service }: { service: any }) {
  const price = (service.base_price_cents / 100).toFixed(2);
  return (
    <div className="rounded-2xl border p-4 shadow-sm">
      <div className="text-sm uppercase text-gray-500">
        {service.category.replace('_', ' ')}
      </div>
      <div className="text-xl font-semibold">{service.name}</div>
      <p className="text-sm text-gray-600 line-clamp-3">
        {service.description || '—'}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-medium">
          ${price}
          {service.price_type === 'hourly' ? '/hr' : ''}
        </span>
        <Link
          href={`/booking?service_id=${service.id}`}
          className="rounded-xl px-3 py-2 bg-black text-white text-sm"
        >
          Book
        </Link>
      </div>
    </div>
  );
}
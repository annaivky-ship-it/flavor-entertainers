"use client";

import { useState } from 'react';

export default function CopyButton({ value }: { value: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="ml-2 text-xs rounded-lg border px-2 py-1"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setOk(true);
        setTimeout(() => setOk(false), 1000);
      }}
    >
      {ok ? 'Copied' : 'Copy'}
    </button>
  );
}
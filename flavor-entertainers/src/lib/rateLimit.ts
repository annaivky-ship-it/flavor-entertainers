type Bucket = { tokens: number; reset: number };
const buckets = new Map<string, Bucket>();

function take(key: string, limit: number, windowSec: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.reset) {
    buckets.set(key, { tokens: limit - 1, reset: now + windowSec * 1000 });
    return true;
  }
  if (bucket.tokens > 0) {
    bucket.tokens -= 1;
    return true;
  }
  return false;
}

export function rateLimit(request: Request, type: 'general' | 'bookings') {
  const ip =
    (request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1')
      .split(',')[0]
      .trim();
  const limit =
    type === 'bookings'
      ? parseInt(process.env.RATE_LIMIT_BOOKINGS || '10', 10)
      : parseInt(process.env.RATE_LIMIT_GENERAL || '100', 10);
  const windowSec =
    type === 'bookings'
      ? parseInt(process.env.RATE_LIMIT_BOOKINGS_WINDOW || '60', 10)
      : parseInt(process.env.RATE_LIMIT_GENERAL_WINDOW || '900', 10);
  if (!take(`${type}:${ip}`, limit, windowSec)) {
    return new Response(JSON.stringify({ error: 'Too many requests' }), {
      status: 429,
    });
  }
  return null;
}
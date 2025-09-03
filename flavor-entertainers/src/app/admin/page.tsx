import { supabaseAdmin } from '@/lib/supabaseServer';

export const revalidate = 0;

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border p-4">
      <div className="text-xs uppercase text-gray-500">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

export default async function Admin() {
  const [{ data: bookings }, { data: earnings }] = await Promise.all([
    supabaseAdmin
      .from('bookings')
      .select('id, booking_reference, status, total_price_cents, created_at')
      .order('created_at', { ascending: false })
      .limit(20),
    supabaseAdmin
      .from('performer_earnings')
      .select('total_earnings_cents, referral_fee_cents, net_payment_cents, created_at'),
  ]);

  const monthRevenue = (bookings || []).reduce(
    (a, b) => a + (b.total_price_cents || 0),
    0
  );
  const referral = (earnings || []).reduce(
    (a, e) => a + (e.referral_fee_cents || 0),
    0
  );
  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Bookings (last 20)" value={(bookings || []).length} />
        <Stat
          label="Gross (recent)"
          value={`$${(monthRevenue / 100).toFixed(2)}`}
        />
        <Stat
          label="Referral (sum)"
          value={`$${(referral / 100).toFixed(2)}`}
        />
        <Stat label="Automation" value="PayID • SMS • WA" />
      </div>
      <div>
        <h2 className="text-lg font-semibold mb-2">Recent bookings</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left">Ref</th>
                <th>Status</th>
                <th>Total</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {(bookings || []).map((b: any) => (
                <tr key={b.id} className="border-t">
                  <td>{b.booking_reference}</td>
                  <td className="capitalize">{b.status}</td>
                  <td>${(b.total_price_cents / 100).toFixed(2)}</td>
                  <td>{new Date(b.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
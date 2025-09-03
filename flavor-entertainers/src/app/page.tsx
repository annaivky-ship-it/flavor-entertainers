import { supabaseAdmin } from '@/lib/supabaseServer';
import ServiceCard from '@/components/ServiceCard';

export const revalidate = 60;

export default async function Page() {
  const { data: services } = await supabaseAdmin
    .from('services')
    .select('*')
    .eq('active', true)
    .order('category');

  return (
    <main className="mx-auto max-w-5xl p-4 space-y-6">
      <h1 className="text-2xl font-bold">Flavor Entertainers — Services</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(services || []).map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </main>
  );
}
import { supabaseAdmin } from './supabaseServer';

export async function requireRole(
  userId: string | null,
  roles: ('admin' | 'performer')[]
) {
  if (!userId) return false;
  const { data, error } = await supabaseAdmin
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single();
  if (error) return false;
  return roles.includes((data?.role as any) || 'customer');
}
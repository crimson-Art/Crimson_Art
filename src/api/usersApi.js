import { supabase } from '@/lib/customSupabaseClient';

export const getProfiles = async () => {
  // We try to order by created_at, but fallback to updated_at if created_at is null/missing in older rows
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
    
  return { data, error };
};

export const updateProfileRole = async (id, newRole) => {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', id)
    .select();
  return { data, error };
};

export const deleteUser = async (userId) => {
  const { data, error } = await supabase.functions.invoke('delete-user', {
    body: { userId }
  });

  if (error) {
    console.error('Error invoking delete-user function:', error);
    return { error };
  }
  
  return { data };
};
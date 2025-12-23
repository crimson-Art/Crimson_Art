import { supabase } from '@/lib/customSupabaseClient';

export const getRetailers = async () => {
  const { data, error } = await supabase
    .from('retailers')
    .select('*')
    .order('created_at', { ascending: true });
  return { data, error };
};

export const getRetailerById = async (id) => {
  const { data, error } = await supabase
    .from('retailers')
    .select('*')
    .eq('id', id)
    .single();
  return { data, error };
};

export const createRetailer = async (retailerData) => {
  const { data, error } = await supabase
    .from('retailers')
    .insert([retailerData])
    .select();
  return { data, error };
};

export const updateRetailer = async (id, retailerData) => {
  const { data, error } = await supabase
    .from('retailers')
    .update(retailerData)
    .eq('id', id)
    .select();
  return { data, error };
};

export const deleteRetailer = async (id) => {
  const { error } = await supabase
    .from('retailers')
    .delete()
    .eq('id', id);
  return { error };
};
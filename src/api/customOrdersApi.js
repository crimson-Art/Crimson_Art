import { supabase } from '@/lib/customSupabaseClient';

export const createCustomOrder = async (orderData) => {
  const { data, error } = await supabase
    .from('custom_orders')
    .insert([orderData])
    .select()
    .single();
  return { data, error };
};

export const uploadCustomOrderImage = async (file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('custom_orders')
      .upload(filePath, file);

    if (uploadError) {
      return { error: uploadError };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('custom_orders')
      .getPublicUrl(filePath);

    return { publicUrl, error: null };
  } catch (error) {
    return { error };
  }
};
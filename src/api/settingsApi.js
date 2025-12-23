import { supabase } from '@/lib/customSupabaseClient';

export const getSettings = async () => {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .order('key', { ascending: true });
  return { data, error };
};

export const getSettingByKey = async (key) => {
  // Using maybeSingle() instead of single() avoids PGRST116 if zero rows found
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle();
  return { data, error };
};

export const updateSetting = async (key, value) => {
  const payload = { 
    key, 
    value,
    updated_at: new Date().toISOString()
  };

  // Optional: Add metadata for known keys if they are being created for the first time
  if (key.startsWith('admin_bg_')) {
    payload.label = 'Admin Background Image';
    payload.type = 'image';
  }
  
  if (key === 'active_font_name') {
    payload.label = 'Active Site Font';
    payload.type = 'text';
  }

  // Using upsert with onConflict: 'key' to handle both insert and update gracefully
  // This prevents 23505 (unique constraint) errors
  const { data, error } = await supabase
    .from('site_settings')
    .upsert(payload, { onConflict: 'key' })
    .select();
    
  return { data, error };
};

export const uploadFile = async (bucket, path, file) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true
    });
  
  if (error) return { error };

  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return { data: publicUrlData, error: null };
};

export const deleteFile = async (bucket, path) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .remove([path]);
  return { data, error };
};
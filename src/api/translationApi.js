import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetch translations for a specific language
 * @param {string} lang 
 * @returns {Promise<Object>} { key: value }
 */
export const getTranslations = async (lang) => {
  const { data, error } = await supabase
    .from('translations')
    .select('key, value')
    .eq('lang', lang);
  
  if (error) {
    console.error('Error fetching translations:', error);
    return {};
  }

  // Convert array to object { key: value }
  return data.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {});
};

/**
 * Fetch all translations (raw rows) for admin management
 * @returns {Promise<{data: Array, error: Object}>}
 */
export const getAllRawTranslations = async () => {
  return await supabase
    .from('translations')
    .select('*')
    .order('key', { ascending: true });
};

/**
 * Update or insert a translation
 * @param {string} key 
 * @param {string} lang 
 * @param {string} value 
 */
export const updateTranslation = async (key, lang, value) => {
  const { data, error } = await supabase
    .from('translations')
    .upsert({ key, lang, value }, { onConflict: 'key, lang' })
    .select();
  return { data, error };
};

/**
 * Delete a translation key across ALL languages
 * @param {string} key 
 */
export const deleteTranslationKey = async (key) => {
  const { error } = await supabase
    .from('translations')
    .delete()
    .eq('key', key);
  return { error };
};

/**
 * Create a new translation key (optional helper)
 * Can initialize with default language value
 */
export const createTranslationKey = async (key, lang, value) => {
  return await updateTranslation(key, lang, value);
};
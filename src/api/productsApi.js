import { supabase } from '@/lib/customSupabaseClient';

export const getProducts = async (filters = {}) => {
  let query = supabase
    .from('products')
    .select('*');

  // Apply filters
  if (filters.series_type) {
    query = query.eq('series_type', filters.series_type);
  }
  
  if (filters.category) {
    query = query.eq('category', filters.category);
  }

  // Apply sorting
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'price_asc':
        query = query.order('price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price', { ascending: false });
        break;
      case 'stock_desc':
        query = query.order('stock', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query;
  return { data, error };
};

export const getRecentProducts = async (limit = 6) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data, error };
};

export const getProductById = async (id) => {
  // Fetch product and its options/values in one query
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      product_options (
        id,
        name,
        created_at,
        product_option_values (
          id,
          label,
          extra_price,
          created_at
        )
      )
    `)
    .eq('id', id)
    .single();
    
  // Sort options and values to ensure consistent rendering
  if (data && data.product_options) {
    data.product_options.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    data.product_options.forEach(option => {
      if (option.product_option_values) {
        option.product_option_values.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      }
    });
  }

  return { data, error };
};

export const createProduct = async (productData) => {
  const { data, error } = await supabase
    .from('products')
    .insert([productData])
    .select()
    .single();
  return { data, error };
};

export const updateProduct = async (id, productData) => {
  const { data, error } = await supabase
    .from('products')
    .update(productData)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

export const deleteProduct = async (id) => {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);
  return { error };
};

export const uploadProductImage = async (file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(filePath, file);

    if (uploadError) {
      return { error: uploadError };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('products')
      .getPublicUrl(filePath);

    return { publicUrl, error: null };
  } catch (error) {
    return { error };
  }
};

// Options Management
export const createProductOption = async (optionData) => {
  const { data, error } = await supabase
    .from('product_options')
    .insert([optionData])
    .select()
    .single();
  return { data, error };
};

export const updateProductOption = async (id, optionData) => {
  const { data, error } = await supabase
    .from('product_options')
    .update(optionData)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

export const deleteProductOption = async (id) => {
  const { error } = await supabase
    .from('product_options')
    .delete()
    .eq('id', id);
  return { error };
};

export const createProductOptionValue = async (valueData) => {
  const { data, error } = await supabase
    .from('product_option_values')
    .insert([valueData])
    .select()
    .single();
  return { data, error };
};

export const updateProductOptionValue = async (id, valueData) => {
  const { data, error } = await supabase
    .from('product_option_values')
    .update(valueData)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

export const deleteProductOptionValue = async (id) => {
  const { error } = await supabase
    .from('product_option_values')
    .delete()
    .eq('id', id);
  return { error };
};
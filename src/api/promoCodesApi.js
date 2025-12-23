import { supabase } from '@/lib/customSupabaseClient';

export const getPromoCodes = async () => {
  const { data, error } = await supabase
    .from('promo_codes')
    .select('*, promo_code_usages(count)')
    .order('created_at', { ascending: false });

  if (error) return { error };

  // Transform data to include usage count easily
  const transformed = data.map(code => ({
    ...code,
    usage_count: code.promo_code_usages?.[0]?.count || 0
  }));

  return { data: transformed, error: null };
};

export const createPromoCode = async (promoData) => {
  const { data, error } = await supabase
    .from('promo_codes')
    .insert([promoData])
    .select()
    .single();
  return { data, error };
};

export const updatePromoCode = async (id, updates) => {
  const { data, error } = await supabase
    .from('promo_codes')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

export const deletePromoCode = async (id) => {
  const { error } = await supabase
    .from('promo_codes')
    .delete()
    .eq('id', id);
  return { error };
};

export const validatePromoCode = async (code, cartTotal, userId) => {
  try {
    const { data: promo, error } = await supabase
      .from('promo_codes')
      .select('*')
      .eq('code', code)
      .single();

    if (error || !promo) {
      return { valid: false, message: 'Code promo invalide.' };
    }

    if (!promo.is_active) {
      return { valid: false, message: 'Ce code promo est inactif.' };
    }

    const now = new Date();
    if (promo.starts_at && new Date(promo.starts_at) > now) {
      return { valid: false, message: 'Ce code promo n\'est pas encore actif.' };
    }

    if (promo.expires_at && new Date(promo.expires_at) < now) {
      return { valid: false, message: 'Ce code promo a expiré.' };
    }

    if (promo.min_order_amount > 0 && cartTotal < promo.min_order_amount) {
      return { valid: false, message: `Le montant minimum pour ce code est de ${promo.min_order_amount}€.` };
    }

    // Check Global Max Uses
    if (promo.max_uses !== null) {
      const { count, error: countError } = await supabase
        .from('promo_code_usages')
        .select('*', { count: 'exact', head: true })
        .eq('promo_code_id', promo.id);

      if (!countError && count >= promo.max_uses) {
        return { valid: false, message: 'Ce code promo a atteint sa limite d\'utilisation.' };
      }
    }

    // Check Per User Max Uses
    if (userId && promo.max_uses_per_user !== null) {
      const { count, error: userCountError } = await supabase
        .from('promo_code_usages')
        .select('*', { count: 'exact', head: true })
        .eq('promo_code_id', promo.id)
        .eq('user_id', userId);
        
      if (!userCountError && count >= promo.max_uses_per_user) {
        return { valid: false, message: 'Vous avez déjà utilisé ce code le nombre maximum de fois.' };
      }
    }

    return { valid: true, promo };

  } catch (err) {
    console.error('Validation error:', err);
    return { valid: false, message: 'Erreur lors de la validation du code.' };
  }
};

export const recordPromoUsage = async (promoId, userId, orderId, discountAmount) => {
  const { data, error } = await supabase
    .from('promo_code_usages')
    .insert([{
      promo_code_id: promoId,
      user_id: userId,
      order_id: orderId,
      discount_amount: discountAmount
    }]);
  return { data, error };
};

export const getPromoStats = async (promoId) => {
   const { data, error } = await supabase
    .from('promo_code_usages')
    .select('discount_amount')
    .eq('promo_code_id', promoId);
    
    if(error) return { error };
    
    const totalDiscountGiven = data.reduce((acc, curr) => acc + (curr.discount_amount || 0), 0);
    const uses = data.length;
    
    return { data: { uses, totalDiscountGiven }, error: null };
};
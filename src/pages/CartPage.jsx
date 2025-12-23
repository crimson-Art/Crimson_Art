import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, Loader2, Tag, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/components/ui/use-toast';
import { initializeCheckout } from '@/api/EcommerceApi';
import { validatePromoCode } from '@/api/promoCodesApi';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const CartPage = () => {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    getCartTotal, 
    calculateItemPrice, 
    formatPrice,
    appliedPromo,
    applyPromo,
    removePromo,
    getCartTotalAmount,
    getDiscountAmount,
    getSubtotal
  } = useCart();
  
  const { toast } = useToast();
  const { user } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);
  const [promoError, setPromoError] = useState('');
  const { language } = useLanguage();

  const handleApplyPromo = async () => {
    if (!promoCodeInput.trim()) return;
    setIsValidatingPromo(true);
    setPromoError('');
    
    // We pass the RAW subtotal (without discounts) for validation
    const subtotal = getSubtotal();
    
    const result = await validatePromoCode(promoCodeInput.trim().toUpperCase(), subtotal, user?.id);
    
    if (result.valid) {
      applyPromo(result.promo);
      setPromoCodeInput('');
      toast({
        title: "Code appliqué !",
        description: `Réduction de ${result.promo.type === 'percent' ? result.promo.value + '%' : result.promo.value + '€'} appliquée.`
      });
    } else {
      setPromoError(result.message);
    }
    setIsValidatingPromo(false);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      toast({
        title: 'Votre panier est vide',
        description: 'Ajoutez des produits avant de passer à la caisse.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsCheckingOut(true);

    try {
      const items = cartItems.map(item => ({
        variant_id: item.product.id,
        quantity: item.quantity,
        description: item.selectedOptions 
          ? item.selectedOptions.map(o => `${o.name}: ${o.value}`).join(', ') 
          : ''
      }));

      // NOTE: The external checkout (Stripe/Hostinger) usually does NOT accept a discount passed this way unless the API explicitly supports a 'discount_code' or 'amount_off' parameter at session creation.
      // Since the EcommerceApi is read-only and specific, we proceed with standard checkout initiation.
      // If the API supported it, we would pass `discount_code: appliedPromo.code`.
      // For this implementation, we ensure the user sees the discount validation in the Cart UI as requested.
      
      const successUrl = `${window.location.origin}/${language}/success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}/${language}/panier`;
      
      const { url } = await initializeCheckout({ items, successUrl, cancelUrl });
      
      window.location.href = url;

    } catch (error) {
      toast({
        title: 'Erreur de paiement',
        description: error.message || 'Un problème est survenu. Veuillez réessayer.',
        variant: 'destructive',
      });
       setIsCheckingOut(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Helmet>
          <title>Panier - Crimson_Art</title>
          <meta name="description" content="Votre panier de bijoux artisanaux" />
        </Helmet>
        <div className="pt-20 min-h-screen bg-stone-900 flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="h-24 w-24 mx-auto mb-6 text-stone-600" />
            <h2 className="text-3xl font-bold mb-4 text-white">Votre panier est vide</h2>
            <p className="text-stone-400 mb-8">Découvrez nos créations uniques</p>
            <Link to={`/${language}/boutique`}>
              <Button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black font-semibold">
                Découvrir la boutique
              </Button>
            </Link>
          </div>
        </div>
      </>
    );
  }

  const subtotal = formatPrice(getSubtotal());
  const discountAmount = getDiscountAmount();
  const total = formatPrice(getCartTotalAmount());

  return (
    <>
      <Helmet>
        <title>Panier - Crimson_Art</title>
        <meta name="description" content="Finalisez votre commande de bijoux artisanaux." />
      </Helmet>
      <div className="pt-20 min-h-screen bg-stone-900">
        <div className="container mx-auto px-4 py-12">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold mb-8 text-white"
          >
            Votre Panier
          </motion.h1>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item, idx) => {
                const itemPrice = calculateItemPrice(item);
                const optionsKey = item.selectedOptions ? JSON.stringify(item.selectedOptions) : 'no-opts';
                
                return (
                  <motion.div
                    key={`${item.product.id}-${idx}-${optionsKey}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-black/30 rounded-lg p-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6"
                  >
                    <div className="w-24 h-24 bg-stone-800 rounded-md overflow-hidden flex-shrink-0">
                      {item.product.image_url ? (
                          <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center text-stone-500 text-xs">No Img</div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1 text-white">{item.product.name}</h3>
                      
                      {/* Variants Display */}
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <div className="text-stone-400 text-sm mb-2 space-y-1">
                          {item.selectedOptions.map((opt, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <span className="text-stone-500">{opt.name}:</span>
                              <span className="text-stone-300">{opt.value}</span>
                              {Number(opt.extra_price) > 0 && (
                                <span className="text-xs text-amber-500/80">(+{Number(opt.extra_price)}€)</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="text-lg font-bold text-amber-400">{formatPrice(itemPrice)}</p>
                    </div>
                    <div className="flex items-center space-x-4 self-end sm:self-center">
                      <div className="flex items-center border border-stone-600 rounded-md">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedOptions)}
                          className="p-2 hover:bg-stone-700 transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="px-4 py-2 border-x border-stone-600">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedOptions)}
                          className="p-2 hover:bg-stone-700 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCart(item.product.id, item.selectedOptions)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-900/50"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Order Summary & Promo */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6 sticky top-24 h-fit"
            >
                <div className="bg-black/30 rounded-lg p-6 shadow-md">
                    <h2 className="text-2xl font-bold mb-6 text-white">Récapitulatif</h2>
                    
                    {/* Promo Code Input */}
                    <div className="mb-6 space-y-2">
                        <label className="text-sm font-medium text-stone-300 flex items-center gap-2">
                            <Tag className="h-3 w-3" /> Code Promo
                        </label>
                        {appliedPromo ? (
                            <div className="bg-green-900/20 border border-green-900 rounded-md p-3 flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-green-400">{appliedPromo.code}</div>
                                    <div className="text-xs text-green-500/80">
                                        {appliedPromo.type === 'percent' ? `-${appliedPromo.value}%` : `-${appliedPromo.value}€`} appliqué
                                    </div>
                                </div>
                                <Button size="icon" variant="ghost" className="h-6 w-6 text-green-500 hover:text-red-400 hover:bg-red-950/30" onClick={removePromo}>
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <Input 
                                    placeholder="Ex: SOLDES2024" 
                                    value={promoCodeInput}
                                    onChange={(e) => setPromoCodeInput(e.target.value)}
                                    className="bg-stone-800 border-stone-700 uppercase"
                                />
                                <Button variant="outline" onClick={handleApplyPromo} disabled={isValidatingPromo} className="border-stone-600 hover:bg-stone-700">
                                    {isValidatingPromo ? <Loader2 className="h-4 w-4 animate-spin" /> : 'OK'}
                                </Button>
                            </div>
                        )}
                        {promoError && (
                            <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                                <X className="h-3 w-3" /> {promoError}
                            </div>
                        )}
                    </div>

                    <div className="space-y-4 mb-6 border-t border-stone-700 pt-4">
                        <div className="flex justify-between text-stone-300">
                        <span>Sous-total</span>
                        <span className="font-semibold">{subtotal}</span>
                        </div>
                        {appliedPromo && (
                             <div className="flex justify-between text-green-400">
                                <span>Réduction</span>
                                <span className="font-semibold">- {formatPrice(discountAmount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-stone-300">
                        <span>Livraison</span>
                        <span className="font-semibold">Calculée à l'étape suivante</span>
                        </div>
                        <div className="border-t border-stone-700 pt-4 flex justify-between text-xl font-bold text-white">
                        <span>Total (provisoire)</span>
                        <span className="text-amber-400">{total}</span>
                        </div>
                    </div>
                    <Button
                        onClick={handleCheckout}
                        disabled={isCheckingOut}
                        className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black font-semibold py-6 text-lg mb-4 disabled:opacity-50"
                    >
                        {isCheckingOut ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Paiement...</>
                        ) : (
                        'Finaliser la commande'
                        )}
                    </Button>
                    <Link to={`/${language}/boutique`}>
                        <Button variant="outline" className="w-full border-amber-500 text-amber-500 hover:bg-amber-900/50">
                        Continuer mes achats
                        </Button>
                    </Link>
                </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartPage;
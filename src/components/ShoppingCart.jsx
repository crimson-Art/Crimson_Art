import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart as ShoppingCartIcon, X, Plus, Minus } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { initializeCheckout } from '@/api/EcommerceApi';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const ShoppingCart = ({ isCartOpen, setIsCartOpen }) => {
  const { toast } = useToast();
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, formatPrice } = useCart();
  const { t } = useLanguage();

  const handleCheckout = useCallback(async () => {
    if (cartItems.length === 0) {
      toast({
        title: t('cart_empty_title', 'Votre panier est vide'),
        description: t('cart_empty_desc', 'Ajoutez des produits avant de passer à la caisse.'),
        variant: 'destructive',
      });
      return;
    }

    try {
      const items = cartItems.map(item => ({
        variant_id: item.product.id,
        quantity: item.quantity,
      }));

      const successUrl = `${window.location.origin}/success`;
      const cancelUrl = window.location.href;

      const { url } = await initializeCheckout({ items, successUrl, cancelUrl });

      window.location.href = url;
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: t('cart_checkout_error_title', 'Erreur de paiement'),
        description: t('cart_checkout_error_desc', 'Un problème est survenu lors de l\'initialisation du paiement. Veuillez réessayer.'),
        variant: 'destructive',
      });
    }
  }, [cartItems, toast, t]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-[100]"
          onClick={() => setIsCartOpen(false)}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-stone-900/80 backdrop-blur-lg shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">{t('cart_title', 'Panier')}</h2>
              <Button onClick={() => setIsCartOpen(false)} variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <X />
              </Button>
            </div>
            <div className="flex-grow p-6 overflow-y-auto space-y-4">
              {cartItems.length === 0 ? (
                <div className="text-center text-gray-400 h-full flex flex-col items-center justify-center">
                  <ShoppingCartIcon size={48} className="mb-4" />
                  <p>{t('cart_empty_message', 'Votre panier est vide.')}</p>
                </div>
              ) : (
                cartItems.map(item => (
                  <div key={item.product.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-lg">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-stone-700 bg-stone-800">
                      {item.product.image_url ? (
                        <img src={item.product.image_url} alt={item.product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-stone-500 text-xs">{t('no_image', 'No Img')}</div>
                      )}
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-white line-clamp-1">{item.product.name}</h3>
                      <p className="text-sm text-amber-400 font-bold">
                        {formatPrice(item.product.price)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center border border-white/20 rounded-md">
                        <Button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} size="sm" variant="ghost" className="px-2 text-white hover:bg-white/10"><Minus size={14} /></Button>
                        <span className="px-2 text-white">{item.quantity}</span>
                        <Button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} size="sm" variant="ghost" className="px-2 text-white hover:bg-white/10"><Plus size={14} /></Button>
                      </div>
                      <Button onClick={() => removeFromCart(item.product.id)} size="sm" variant="ghost" className="text-red-400 hover:text-red-300 text-xs">{t('cart_remove', 'Retirer')}</Button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-white/10">
                <div className="flex justify-between items-center mb-4 text-white">
                  <span className="text-lg font-medium">{t('cart_total', 'Total')}</span>
                  <span className="text-2xl font-bold">{getCartTotal()}</span>
                </div>
                <Button onClick={handleCheckout} className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black font-semibold py-3 text-base">
                  {t('cart_checkout_btn', 'Passer à la caisse')}
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ShoppingCart;
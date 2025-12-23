import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';

const SuccessPage = () => {
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <>
      <Helmet>
        <title>Paiement réussi - Crimson_Art</title>
        <meta name="description" content="Votre commande a été validée avec succès." />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center bg-stone-900 text-white p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-black/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 text-center max-w-2xl w-full"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 20 }}
          >
            <CheckCircle className="h-24 w-24 mx-auto text-green-400 mb-6" />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold gold-text mb-4">Merci pour votre commande!</h1>
          <p className="text-stone-300 text-lg mb-8">
            Votre paiement a été traité avec succès. Vous recevrez bientôt un e-mail de confirmation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/boutique">
              <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black font-semibold py-3 text-base">
                Continuer mes achats
              </Button>
            </Link>
            <Link to="/mon-compte">
              <Button variant="outline" className="w-full border-amber-500 text-amber-500 hover:bg-amber-500/10 hover:text-amber-400 py-3 text-base">
                Voir mes commandes
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default SuccessPage;
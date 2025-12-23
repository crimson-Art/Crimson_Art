import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getProducts } from '@/api/productsApi';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const ProductsList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { language, t } = useLanguage();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const { data, error } = await getProducts();
      if (error) {
        console.error('Failed to fetch products', error);
        toast({
          title: t('error_title', 'Erreur'),
          description: t('products_load_error', 'Impossible de charger les produits.'),
          variant: "destructive"
        });
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [toast, t]);

  const handleAddToCart = (e, product) => {
    e.preventDefault(); 
    addToCart(product, 1);
    toast({
      title: t('cart_added_title', 'Ajouté au panier'),
      description: t('cart_added_desc', '{{product}} a été ajouté à votre panier.', { product: product.name }),
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-12 w-12 animate-spin text-amber-500" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-stone-400">{t('no_products_available', 'Aucun produit disponible pour le moment.')}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {products.map((product, index) => (
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="group bg-stone-800 rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-stone-700 flex flex-col"
        >
          <Link to={`/${language}/produit/${product.id}`} className="block relative aspect-square overflow-hidden bg-white">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-stone-200 text-stone-400">
                {t('no_image', 'Pas d\'image')}
              </div>
            )}
            {product.stock <= 0 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-white font-bold px-4 py-2 border-2 border-white transform -rotate-12">{t('sold_out', 'EPUISE')}</span>
              </div>
            )}
          </Link>
          
          <div className="p-5 flex flex-col flex-grow">
            <div className="mb-2">
               <span className="text-xs uppercase tracking-wider text-amber-500 font-medium">{product.category}</span>
            </div>
            <Link to={`/${language}/produit/${product.id}`}>
              <h3 className="text-xl font-bold mb-2 text-white group-hover:text-amber-500 transition-colors line-clamp-1">{product.name}</h3>
            </Link>
            <p className="text-stone-400 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
            
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-stone-700">
              <span className="text-xl font-bold text-white">{product.price} €</span>
              <Button 
                size="sm" 
                onClick={(e) => handleAddToCart(e, product)}
                disabled={product.stock <= 0}
                className="bg-amber-500 hover:bg-amber-600 text-black font-medium"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                {t('btn_add', 'Ajouter')}
              </Button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default ProductsList;
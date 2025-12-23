import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getRecentProducts } from '@/api/productsApi';
import { useLanguage } from '@/contexts/LanguageContext';

const ProductCarousel = () => {
  const [products, setProducts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(true);
  const { language, t } = useLanguage();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const { data, error } = await getRecentProducts(5);
      if (error) {
        console.error('Erreur lors du chargement des produits :', error.message);
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length === 0) return;

    const timer = setInterval(() => {
      handleNext();
    }, 5000);

    return () => clearInterval(timer);
  }, [currentIndex, products]);

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % products.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  if (loading) {
    return (
      <div className="h-[500px] md:h-[600px] flex items-center justify-center bg-stone-100 rounded-lg">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="h-[500px] md:h-[600px] flex items-center justify-center bg-stone-100 rounded-lg">
        <p className="text-stone-500">{t('carousel_no_products', 'Aucun produit à afficher pour le moment.')}</p>
      </div>
    );
  }

  const currentProduct = products[currentIndex];

  return (
    <div className="relative overflow-hidden rounded-lg">
      <div className="relative h-[500px] md:h-[600px]">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 },
            }}
            className="absolute inset-0"
          >
            <div className="grid md:grid-cols-2 gap-8 h-full items-center bg-white p-8 md:p-12 rounded-lg shadow-xl">
              <div className="flex items-center justify-center h-full">
                {currentProduct.image_url ? (
                  <img
                    src={currentProduct.image_url}
                    alt={currentProduct.name}
                    className="max-h-96 w-full object-contain rounded-lg"
                  />
                ) : (
                   <div className="h-64 w-full bg-stone-200 rounded flex items-center justify-center text-stone-400">
                      {t('no_image', 'Pas d\'image')}
                   </div>
                )}
              </div>

              <div className="flex flex-col justify-center space-y-6">
                <span className="text-amber-600 font-semibold text-sm uppercase tracking-wider">
                  {currentProduct.category || t('new_arrival', 'Nouveauté')}
                </span>
                <h3 className="text-3xl md:text-4xl font-bold">
                  {currentProduct.name}
                </h3>
                <p className="text-stone-600 text-lg line-clamp-3">
                  {currentProduct.description}
                </p>
                <div className="flex items-center space-x-4">
                  <span className="text-3xl font-bold gold-text">
                    {currentProduct.price}€
                  </span>
                </div>
                <div className="flex space-x-4">
                  <Link to={`/${language}/produit/${currentProduct.id}`}>
                    <Button className="bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8">
                      {t('btn_discover', 'Découvrir')}
                    </Button>
                  </Link>
                  <Link to={`/${language}/boutique`}>
                    <Button variant="outline" className="border-amber-500 text-amber-600 hover:bg-amber-50">
                      {t('btn_view_collection', 'Voir la Collection')}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors z-10"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors z-10"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
        {products.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > currentIndex ? 1 : -1);
              setCurrentIndex(idx);
            }}
            className={`w-2 h-2 rounded-full transition-all ${idx === currentIndex ? 'bg-amber-500 w-8' : 'bg-stone-300'
              }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductCarousel;
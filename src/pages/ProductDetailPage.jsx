import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShoppingCart, 
  ArrowLeft, 
  Truck, 
  Shield, 
  Award, 
  Loader2, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/components/ui/use-toast';
import { getProductById } from '@/api/productsApi';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

// Helper component to render description with improved typography
const ProductDescription = ({ description }) => {
  if (!description) return null;

  // Check if the description contains HTML tags
  const containsHtml = /[<>&\/"]/.test(description); // Simple check for common HTML characters

  if (containsHtml) {
    return (
      <div 
        className="prose prose-sm max-w-none text-stone-600 leading-relaxed space-y-3 product-description-content"
        dangerouslySetInnerHTML={{ __html: description }}
      />
    );
  } else {
    // If no HTML, split by line breaks and render as paragraphs
    const paragraphs = description.split('\n').filter(p => p.trim() !== '');
    return (
      <div className="max-w-prose text-sm leading-relaxed text-stone-600 space-y-3">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    );
  }
};


const ProductDetailPage = () => {
  const { id } = useParams();
  const { language } = useLanguage();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Options State
  const [selectedOptions, setSelectedOptions] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);
  
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      const { data, error } = await getProductById(id);
      if (error) {
        setError(error);
      } else {
        setProduct(data);
        setTotalPrice(Number(data.price));
      }
      setLoading(false);
    };
    
    if (id) {
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    if (product) {
      let extra = 0;
      Object.values(selectedOptions).forEach(opt => {
         extra += Number(opt.extra_price || 0);
      });
      setTotalPrice(Number(product.price) + extra);
    }
  }, [selectedOptions, product]);

  // Derive images array strictly as requested
  const images = useMemo(() => {
    if (!product) return [];
    
    // Check if images array exists and has content
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images;
    }
    
    // Fallback to legacy single image_url
    if (product.image_url) {
      return [product.image_url];
    }
    
    return [];
  }, [product]);

  // Reset image index when product changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [id]);

  const handleNextImage = (e) => {
    e?.stopPropagation();
    if (images.length <= 1) return;
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e) => {
    e?.stopPropagation();
    if (images.length <= 1) return;
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleThumbnailClick = (index) => {
    setCurrentImageIndex(index);
  };

  const handleOptionChange = (optionName, valueObj) => {
    setSelectedOptions(prev => ({
      ...prev,
      [optionName]: {
        name: optionName,
        value: valueObj.label,
        extra_price: valueObj.extra_price
      }
    }));
  };

  const handleAddToCart = () => {
    // Validate options
    if (product.product_options && product.product_options.length > 0) {
      const missingOptions = product.product_options.filter(opt => !selectedOptions[opt.name]);
      if (missingOptions.length > 0) {
        toast({
          title: "Options manquantes",
          description: `Veuillez sélectionner : ${missingOptions.map(o => o.name).join(', ')}`,
          variant: "destructive"
        });
        return;
      }
    }

    // Convert object to array for cart
    const optionsArray = Object.values(selectedOptions);

    addToCart(product, quantity, optionsArray);
    toast({
      title: 'Ajouté au panier',
      description: `${quantity} x ${product.name} ajouté(s) à votre panier.`,
    });
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Produit non trouvé</h2>
          <p className="text-stone-500 mb-6">Ce produit n'existe pas ou a été retiré.</p>
          <Link to={`/${language}/boutique`}>
            <Button className="bg-amber-500 hover:bg-amber-600 text-black">Retour à la boutique</Button>
          </Link>
        </div>
      </div>
    );
  }

  const siteUrl = `https://crimsonart.example.com/${language}/produit/${product.id}`;
  const ogImageUrl = images[0] || 'https://crimsonart.example.com/og-image.jpg';

  return (
    <>
      <Helmet>
        <title>{`${product.name} - ${product.category} | Crimson_Art`}</title>
        <meta name="description" content={`${product.description ? product.description.substring(0, 150) : 'Bijou unique'}... Achat en ligne, livraison Europe.`} />
        <link rel="canonical" href={siteUrl} />
        <meta property="og:title" content={`${product.name} | Crimson_Art`} />
        <meta property="og:description" content={product.description || ''} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:url" content={siteUrl} />
        <meta property="og:type" content="product" />
        <meta property="product:price:amount" content={totalPrice} />
        <meta property="product:price:currency" content="EUR" />
      </Helmet>

      <div className="pt-20 min-h-screen bg-stone-50">
        <div className="container mx-auto px-4 py-12">
          <Link to={`/${language}/boutique`}>
            <Button variant="ghost" className="mb-8 hover:bg-stone-200">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la boutique
            </Button>
          </Link>

          <div className="grid md:grid-cols-2 gap-12 bg-white rounded-lg p-8 shadow-lg">
            {/* Image Gallery Section */}
            <div className="flex flex-col gap-4">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                className="relative flex items-center justify-center bg-stone-100 rounded-lg overflow-hidden group aspect-square md:aspect-[4/3] max-h-[600px]"
              >
                {images.length > 0 ? (
                  <img
                    src={images[currentImageIndex]}
                    alt={`${product.name} - Vue ${currentImageIndex + 1}`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-stone-400">
                    <span className="text-lg">Image non disponible</span>
                  </div>
                )}

                {/* Navigation Arrows - Only show if multiple images exist */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      aria-label="Image précédente"
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-stone-800 shadow-md transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      aria-label="Image suivante"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-stone-800 shadow-md transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                    
                    {/* Mobile Image Counter Badge */}
                    <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-2 py-1 rounded-full md:hidden">
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}
              </motion.div>

              {/* Thumbnails Row - Only show if multiple images exist */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-stone-300 scrollbar-track-transparent px-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleThumbnailClick(idx)}
                      aria-label={`Voir l'image ${idx + 1}`}
                      className={cn(
                        "relative flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-all duration-200",
                        idx === currentImageIndex 
                          ? "border-amber-500 ring-2 ring-amber-500/20 opacity-100" 
                          : "border-transparent hover:border-stone-300 opacity-70 hover:opacity-100"
                      )}
                    >
                      <img 
                        src={img} 
                        alt={`Miniature ${idx + 1}`} 
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col justify-center space-y-6"
            >
              <div>
                <span className="text-amber-600 font-semibold text-sm uppercase tracking-wider">
                  {product.category || 'Collection'}
                </span>
                <h1 className="text-5xl font-bold mt-2 mb-4">{product.name}</h1>
                
                {/* Product Description with improved typography */}
                <ProductDescription description={product.description} />

              </div>

              {/* Price Display */}
              <div className="border-t border-b border-stone-200 py-6">
                <div className="flex items-baseline space-x-4">
                  <span className="text-4xl font-bold gold-text">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(totalPrice)}
                  </span>
                  <span className="text-stone-500">TVA incluse</span>
                </div>
              </div>

              {/* Product Options Selectors */}
              {product.product_options && product.product_options.length > 0 && (
                <div className="space-y-4 py-2">
                  {product.product_options.map((option) => (
                    <div key={option.id} className="space-y-2">
                      <label className="text-sm font-medium text-stone-700">{option.name}</label>
                      <div className="flex flex-wrap gap-2">
                        {option.product_option_values && option.product_option_values.map((val) => {
                           const isSelected = selectedOptions[option.name]?.value === val.label;
                           return (
                              <button
                                key={val.id}
                                onClick={() => handleOptionChange(option.name, val)}
                                className={`px-4 py-2 rounded border text-sm transition-all ${
                                  isSelected 
                                    ? 'bg-amber-500 text-black border-amber-600 font-medium' 
                                    : 'bg-white text-stone-600 border-stone-300 hover:border-amber-400'
                                }`}
                              >
                                {val.label}
                                {Number(val.extra_price) > 0 && (
                                  <span className="ml-1 text-xs opacity-70">
                                    (+{Number(val.extra_price)}€)
                                  </span>
                                )}
                              </button>
                           );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Quantity and Add to Cart */}
              <div className="flex items-center space-x-4 pt-4">
                <span className="font-semibold">Quantité :</span>
                <div className="flex items-center border border-stone-300 rounded-md">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-stone-100 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-6 py-2 border-x border-stone-300">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 hover:bg-stone-100 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <Button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold py-6 text-lg w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                {product.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock'}
              </Button>

              <div className="grid grid-cols-3 gap-4 pt-6">
                <div className="text-center">
                  <Truck className="h-8 w-8 mx-auto mb-2 text-amber-600" />
                  <p className="text-xs text-stone-600">Livraison Europe</p>
                </div>
                <div className="text-center">
                  <Shield className="h-8 w-8 mx-auto mb-2 text-amber-600" />
                  <p className="text-xs text-stone-600">Paiement sécurisé</p>
                </div>
                <div className="text-center">
                  <Award className="h-8 w-8 mx-auto mb-2 text-amber-600" />
                  <p className="text-xs text-stone-600">Fait main & Qualité</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetailPage;
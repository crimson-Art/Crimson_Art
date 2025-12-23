import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, ArrowLeft, Truck, Shield, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { products } from '@/data/products';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/components/ui/use-toast';

const ProductPage = () => {
  const { id } = useParams();
  const product = products.find(p => p.id === parseInt(id));
  const { addItem } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Produit non trouvé</h2>
          <Link to="/boutique">
            <Button>Retour à la boutique</Button>
          </Link>
        </div>
      </div>
    );
  }

  const siteUrl = `https://crimsonart.example.com/produit/${product.id}`;
  const ogImageUrl = product.image;

  const handleAddToCart = () => {
    addItem(product, quantity);
    toast({
      title: 'Ajouté au panier',
      description: `${quantity} x ${product.name} ajouté(s) à votre panier.`,
    });
  };

  return (
    <>
      <Helmet>
        <title>{`${product.name} - ${product.category} | Crimson_Art`}</title>
        <meta name="description" content={`${product.description.substring(0, 150)}... Achat en ligne, livraison Europe.`} />
        <meta name="keywords" content={`${product.name}, ${product.category}, bijoux artisanaux, ${product.material}, bijou personnalisé`} />
        <link rel="canonical" href={siteUrl} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={`${product.name} | Crimson_Art`} />
        <meta property="og:description" content={`${product.description.substring(0, 150)}...`} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:url" content={siteUrl} />
        <meta property="og:type" content="product" />
        <meta property="product:price:amount" content={product.price} />
        <meta property="product:price:currency" content="EUR" />
      </Helmet>

      <div className="pt-20 min-h-screen bg-stone-50">
        <div className="container mx-auto px-4 py-12">
          <Link to="/boutique">
            <Button variant="ghost" className="mb-8">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la boutique
            </Button>
          </Link>

          <div className="grid md:grid-cols-2 gap-12 bg-white rounded-lg p-8 shadow-lg">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-center"
            >
              <img
                src={product.image}
                alt={`${product.name}, un ${product.category} de Crimson_Art`}
                className="max-h-[600px] object-contain rounded-lg"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col justify-center space-y-6"
            >
              <div>
                <span className="text-amber-600 font-semibold text-sm uppercase tracking-wider">
                  {product.category}
                </span>
                <h1 className="text-5xl font-bold mt-2 mb-4">{product.name}</h1>
                <p className="text-stone-600 text-lg leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="border-t border-b border-stone-200 py-6">
                <div className="flex items-baseline space-x-4">
                  <span className="text-4xl font-bold gold-text">{product.price}€</span>
                  <span className="text-stone-500">TVA incluse</span>
                </div>
              </div>

              <div>
                <span className="font-semibold block mb-2">Matériaux :</span>
                <p className="text-stone-600">{product.material}</p>
              </div>

              <div className="flex items-center space-x-4">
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
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold py-6 text-lg w-full"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Ajouter au panier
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

export default ProductPage;
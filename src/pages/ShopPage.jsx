import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link, useSearchParams, useParams } from 'react-router-dom';
import {
  Filter,
  ArrowUpDown,
  Search,
  Gem,
  Layers,
  HeartHandshake as Handshake,
  PenTool,
  Loader2,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getProducts } from '@/api/productsApi';
import { useToast } from '@/components/ui/use-toast';
import { useCart } from '@/hooks/useCart';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext'; // 👈 AJOUTÉ

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useParams();
  const { t } = useLanguage();
  
  // 👈 AJOUTÉ : Gestion des settings de couleur
  const { settings } = useSettings() || {};
  const rawShopTextColor = settings?.shop_text_color;
  const DEFAULT_TEXT_COLOR = '#e5e5e5';
  const isValidHexColor = (value) =>
    typeof value === 'string' &&
    /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value.trim());
  const shopTextColor = isValidHexColor(rawShopTextColor)
    ? rawShopTextColor.trim()
    : DEFAULT_TEXT_COLOR;

  const SERIES_TYPES = {
    small_series: {
      label: t('shop_series_small', 'Petites Séries'),
      icon: Layers,
      description: t('shop_series_small_desc', 'Créations en édition limitée.'),
    },
    medium_large_series: {
      label: t('shop_series_medium', 'Moyennes & Grandes Séries'),
      icon: Gem,
      description: t('shop_series_medium_desc', 'Nos collections permanentes.'),
    },
    series_themes: {
      label: t('shop_series_themes', 'Thèmes des séries'),
      icon: BookOpen,
      description: t('shop_series_themes_desc', 'Inspirations thématiques.'),
    },
    partnership: {
      label: t('shop_series_partner', 'Partenariats'),
      icon: Handshake,
      description: t('shop_series_partner_desc', 'Collaborations exclusives.'),
    },
  };

  const CATEGORIES = [
    { id: 'all', label: t('cat_all', 'Tout voir') },
    { id: 'ring', label: t('cat_rings', 'Bagues') },
    { id: 'bracelet', label: t('cat_bracelets', 'Bracelets') },
    { id: 'necklace', label: t('cat_necklaces', 'Colliers') },
    { id: 'accessory', label: t('cat_accessories', 'Accessoires') },
  ];

  const defaultTab = searchParams.get('type') || 'small_series';
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('created_at_desc');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();
  const { addToCart } = useCart();

  useEffect(() => {
    setSearchParams({ type: activeTab });
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeCategory, sortBy]);

  const fetchProducts = async () => {
    setLoading(true);
    const filters = {
      series_type: activeTab,
      category: activeCategory !== 'all' ? activeCategory : undefined,
      sortBy,
    };

    const { data, error } = await getProducts(filters);

    if (error) {
      toast({
        title: t('error_title', 'Erreur'),
        description: t('products_load_error', 'Impossible de charger les produits.'),
        variant: 'destructive',
      });
      setProducts([]);
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    addToCart(product, 1);
    toast({
      title: t('cart_added_title', 'Ajouté au panier'),
      description: t('cart_added_desc', '{{product}} a été ajouté à votre panier.', {
        product: product.name,
      }),
    });
  };

  return (
    <>
      <Helmet>
        <title>{t('shop_page_title', 'Boutique - Crimson_Art')}</title>
        <meta
          name="description"
          content={t(
            'shop_page_desc',
            'Découvrez nos collections de bijoux : Petites séries, Grandes séries, Thèmes et Partenariats.',
          )}
        />
      </Helmet>

      {/* 👈 MODIFIÉ : Ajout de style={{ color: shopTextColor }} */}
      <div 
        className="pt-20 min-h-screen bg-stone-950 text-white pb-20"
        style={{ color: shopTextColor }}
      >
        {/* Header Section */}
        <div className="bg-stone-900 border-b border-stone-800 py-12 mb-8">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-amber-500 mb-4">
              {t('shop_hero_title', 'La Boutique')}
            </h1>
            <p className="text-stone-400 max-w-2xl text-lg">
              {t(
                'shop_hero_subtitle',
                "Explorez mes univers, des pièces uniques aux collections tirées de mythes et légendes autant que d'histoire.",
              )}
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main Content Column */}
            <div className="flex-1">
              {/* Tabs Navigation */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-8">
                <TabsList className="w-full grid grid-cols-1 sm:grid-cols-4 h-auto gap-2 bg-transparent p-0">
                  {Object.entries(SERIES_TYPES).map(([key, info]) => {
                    const Icon = info.icon;
                    return (
                      <TabsTrigger
                        key={key}
                        value={key}
                        className="data-[state=active]:bg-amber-600 data-[state=active]:text-white
                                   bg-stone-900 text-stone-400 border border-stone-800
                                   py-4 min-h-[140px] h-full
                                   flex flex-col items-center justify-center gap-2
                                   rounded-lg transition-all hover:bg-stone-800
                                   whitespace-normal break-words text-center"
                      >
                        <Icon className="h-6 w-6" />
                        <span className="font-serif font-bold text-sm text-center">
                          {info.label}
                        </span>
                        <span className="text-[11px] font-normal opacity-70 hidden md:inline text-center px-1">
                          {info.description}
                        </span>
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>

              {/* Filters & Sort Bar */}
              <div className="flex flex-col md:flex-row gap-4 mb-8 bg-stone-900/50 p-4 rounded-lg border border-stone-800">
                {/* Category Filters */}
                <div className="flex-1 overflow-x-auto">
                  <div className="flex gap-2">
                    {CATEGORIES.map((cat) => (
                      <Button
                        key={cat.id}
                        variant={activeCategory === cat.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`whitespace-nowrap ${
                          activeCategory === cat.id
                            ? 'bg-amber-500 hover:bg-amber-600 border-amber-500'
                            : 'bg-transparent border-stone-700 text-stone-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2 min-w-[200px]">
                  <ArrowUpDown className="h-4 w-4 text-stone-500" />
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="bg-stone-900 border-stone-700 text-stone-300">
                      <SelectValue
                        placeholder={t('sort_placeholder', 'Trier par...')}
                      />
                    </SelectTrigger>
                    <SelectContent className="bg-stone-900 border-stone-800 text-stone-300">
                      <SelectItem value="created_at_desc">
                        {t('sort_newest', 'Nouveautés')}
                      </SelectItem>
                      <SelectItem value="price_asc">
                        {t('sort_price_asc', 'Prix croissant')}
                      </SelectItem>
                      <SelectItem value="price_desc">
                        {t('sort_price_desc', 'Prix décroissant')}
                      </SelectItem>
                      <SelectItem value="stock_desc">
                        {t('sort_availability', 'Disponibilité')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Products Grid */}
              {loading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="h-12 w-12 animate-spin text-amber-500" />
                </div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{
                        opacity: 0,
                        y: 20,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        delay: index * 0.05,
                      }}
                      className="group bg-stone-900 rounded-lg overflow-hidden border border-stone-800 hover:border-amber-500/50 hover:shadow-lg transition-all flex flex-col"
                    >
                      <Link
                        to={`/${lang}/produit/${product.id}`}
                        className="block relative aspect-square overflow-hidden bg-white"
                      >
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-stone-200 text-stone-400">
                            {t('no_image', "Pas d'image")}
                          </div>
                        )}
                        {product.stock <= 0 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                            <span className="text-white font-bold px-4 py-2 border-2 border-white transform -rotate-12">
                              {t('sold_out', 'ÉPUISÉ')}
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="p-4 flex flex-col flex-grow">
                        <div className="mb-2 flex justify-between items-start">
                          <span className="text-xs uppercase tracking-wider text-amber-500 font-medium">
                            {CATEGORIES.find((c) => c.id === product.category)?.label ||
                              product.category}
                          </span>
                        </div>
                        <Link to={`/${lang}/produit/${product.id}`}>
                          <h3 className="text-lg font-bold mb-2 text-white group-hover:text-amber-500 transition-colors line-clamp-1">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="text-stone-400 text-sm mb-4 line-clamp-2 flex-grow">
                          {product.description}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-stone-800 mt-auto">
                          <span className="text-xl font-bold text-white">
                            {product.price} €
                          </span>
                          <Button
                            size="sm"
                            onClick={(e) => handleAddToCart(e, product)}
                            disabled={product.stock <= 0}
                            className="bg-amber-600 hover:bg-amber-700 text-white font-medium"
                          >
                            {t('btn_add', 'Ajouter')}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-stone-900/50 rounded-lg border border-stone-800 border-dashed">
                  <p className="text-xl text-stone-500 font-serif">
                    {t(
                      'shop_no_results',
                      'Aucun produit trouvé dans cette catégorie.',
                    )}
                  </p>
                  <Button
                    variant="link"
                    onClick={() => {
                      setActiveCategory('all');
                      setSortBy('created_at_desc');
                    }}
                    className="text-amber-500 mt-2"
                  >
                    {t('shop_reset_filters', 'Réinitialiser les filtres')}
                  </Button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:w-80 flex-shrink-0">
              <div className="sticky top-24 space-y-6">
                {/* Custom Order CTA Card */}
                <div className="bg-gradient-to-br from-amber-600 to-amber-800 rounded-xl p-6 text-center text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <PenTool className="h-32 w-32" />
                  </div>
                  <div className="relative z-10">
                    <div className="bg-black/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <PenTool className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold mb-2">
                      {t('shop_custom_title', 'Créations Sur Mesure')}
                    </h3>
                    <p className="text-amber-100 text-sm mb-6 leading-relaxed">
                      {t(
                        'shop_custom_desc',
                        "Vous avez une idée unique en tête ? Je me ferais une joie de réaliser vos bijoux personnalisés selon vos envies et votre budget.",
                      )}
                    </p>
                    <Link to={`/${lang}/sur-mesure`}>
                      <Button className="w-full bg-white text-amber-700 hover:bg-stone-100 font-bold hover:scale-105 transition-transform">
                        {t('shop_btn_quote', 'Demander un devis')}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Help Block */}
                <div className="bg-stone-900 border border-stone-800 rounded-xl p-6">
                  <h4 className="font-bold text-stone-200 mb-4">
                    {t('shop_help_title', "Besoin d'aide ?")}
                  </h4>
                  <p className="text-sm text-stone-400 mb-4">
                    {t(
                      'shop_help_desc',
                      "Je me ferais une joie de vous conseiller sur le choix de vos bijoux. Que cela soit pour vous ou pour offrir, n'hésitez surtout pas.",
                    )}
                  </p>
                  <Link to={`/${lang}/contact`}>
                    <Button
                      variant="outline"
                      className="w-full border-stone-700 text-stone-300 hover:bg-stone-800"
                    >
                      {t('shop_btn_contact', 'Contactez-nous')}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ShopPage;

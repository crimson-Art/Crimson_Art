import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, Loader2, ExternalLink } from 'lucide-react';
import { getRetailers } from '@/api/retailersApi';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

const RetailersPage = () => {
  const { t } = useLanguage();
  const [retailers, setRetailers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const siteUrl = "https://crimsonart.example.com/nos-creations-en-boutique";
  const ogImageUrl = `https://crimsonart.example.com/og-retailers-image.jpg`;

  useEffect(() => {
    fetchRetailers();
  }, []);

  const fetchRetailers = async () => {
    setLoading(true);
    const { data, error } = await getRetailers();
    if (error) {
      console.error("Error loading retailers:", error);
      setError(t('retailers_error_load', "Impossible de charger la liste des boutiques pour le moment."));
    } else {
      setRetailers(data || []);
    }
    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>{t('retailers_page_title', 'Nos Créations en Boutique - Points de Vente Crimson_Art')}</title>
        <meta name="description" content={t('retailers_page_desc', 'Trouvez les créations Crimson_Art près de chez vous. Découvrez la liste de nos boutiques partenaires.')} />
        <link rel="canonical" href={siteUrl} />
        <meta property="og:title" content={t('retailers_page_title')} />
        <meta property="og:description" content={t('retailers_page_desc')} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:url" content={siteUrl} />
      </Helmet>

      <div className="pt-20 min-h-screen bg-stone-100 text-stone-900">
        {/* Hero Section */}
        <div className="relative bg-stone-900 text-white py-24 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560440021-33f9b8478e28?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
          <div className="relative container mx-auto px-4 text-center z-10">
            <motion.h1 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="text-5xl md:text-7xl font-bold mb-6 font-serif gold-text tracking-wide"
            >
              {t('retailers_hero_title', 'Nos Boutiques Partenaires')}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.1 }} 
              className="text-stone-200 text-xl max-w-2xl mx-auto font-light leading-relaxed"
            >
              {t('retailers_hero_desc', "Venez découvrir, toucher et essayer nos créations uniques dans l'un de nos points de vente exclusifs.")}
            </motion.p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16 max-w-6xl">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-amber-600" />
            </div>
          ) : error ? (
             <div className="text-center py-20">
              <p className="text-red-600 text-xl">{error}</p>
              <Button onClick={fetchRetailers} className="mt-4" variant="outline">{t('btn_retry', 'Réessayer')}</Button>
            </div>
          ) : retailers.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-stone-200">
              <MapPin className="h-16 w-16 mx-auto text-stone-300 mb-4" />
              <h2 className="text-2xl font-bold text-stone-800 mb-2">{t('retailers_empty_title', 'Aucun point de vente pour le moment')}</h2>
              <p className="text-stone-600">{t('retailers_empty_desc', 'Nous travaillons activement à l\'expansion de notre réseau. Revenez bientôt !')}</p>
            </div>
          ) : (
            <div className="space-y-16">
              {retailers.map((retailer, idx) => (
                <motion.div
                  key={retailer.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5 }}
                  className="bg-white rounded-2xl shadow-xl overflow-hidden border border-stone-200 flex flex-col lg:flex-row group hover:shadow-2xl transition-all duration-300"
                >
                  {/* Content Side */}
                  <div className="p-8 lg:p-12 lg:w-1/2 flex flex-col justify-center relative">
                     <div className="absolute top-0 left-0 w-2 h-full bg-amber-500/0 group-hover:bg-amber-500 transition-colors duration-300"></div>
                     
                    <h2 className="text-3xl lg:text-4xl font-bold mb-6 text-stone-900 font-serif">{retailer.name}</h2>
                    
                    <p className="text-stone-700 text-lg mb-8 leading-relaxed">
                      {retailer.description || t('retailers_default_desc', "Venez nous rendre visite pour découvrir notre collection exclusive.")}
                    </p>
                    
                    <div className="space-y-5 text-stone-800">
                      <div className="flex items-start group/item">
                        <div className="bg-amber-100 p-2 rounded-full mr-4 group-hover/item:bg-amber-200 transition-colors">
                          <MapPin className="h-6 w-6 text-amber-700" />
                        </div>
                        <div>
                          <span className="font-semibold block text-sm text-stone-500 uppercase tracking-wider mb-1">{t('retailers_label_address', 'Adresse')}</span>
                          <span className="text-lg">{retailer.address}</span>
                        </div>
                      </div>

                      <div className="flex items-start group/item">
                        <div className="bg-amber-100 p-2 rounded-full mr-4 group-hover/item:bg-amber-200 transition-colors">
                          <Clock className="h-6 w-6 text-amber-700" />
                        </div>
                         <div>
                          <span className="font-semibold block text-sm text-stone-500 uppercase tracking-wider mb-1">{t('retailers_label_hours', 'Horaires')}</span>
                          <span className="text-lg">{retailer.hours || t('retailers_hours_unknown', "Non spécifié")}</span>
                        </div>
                      </div>

                      {(retailer.phone && retailer.phone !== 'N/A') && (
                        <div className="flex items-start group/item">
                          <div className="bg-amber-100 p-2 rounded-full mr-4 group-hover/item:bg-amber-200 transition-colors">
                            <Phone className="h-6 w-6 text-amber-700" />
                          </div>
                          <div>
                             <span className="font-semibold block text-sm text-stone-500 uppercase tracking-wider mb-1">{t('retailers_label_phone', 'Téléphone')}</span>
                             <a href={`tel:${retailer.phone.replace(/\s/g, '')}`} className="text-lg hover:text-amber-600 transition-colors font-medium underline underline-offset-4 decoration-amber-300/50 hover:decoration-amber-500">
                              {retailer.phone}
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Map Side */}
                  <div className="lg:w-1/2 bg-stone-200 min-h-[300px] lg:min-h-full relative overflow-hidden">
                     {retailer.map_link ? (
                        <iframe
                          src={retailer.map_link}
                          width="100%"
                          height="100%"
                          style={{ border: 0, minHeight: '100%' }}
                          loading="lazy"
                          title={t('retailers_map_title', `Carte pour ${retailer.name}`)}
                          className="grayscale hover:grayscale-0 transition-all duration-700"
                        ></iframe>
                     ) : (
                       <div className="flex items-center justify-center h-full bg-stone-100 text-stone-400">
                          <div className="text-center">
                            <MapPin className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>{t('retailers_no_map', 'Carte non disponible')}</p>
                          </div>
                       </div>
                     )}
                     
                     {retailer.map_link && (
                       <div className="absolute bottom-4 right-4">
                         <a 
                           href={retailer.map_link.replace('embed.html', '')} 
                           target="_blank" 
                           rel="noopener noreferrer"
                           className="bg-white text-stone-900 text-xs font-bold py-2 px-4 rounded-full shadow-lg flex items-center gap-2 hover:bg-amber-500 hover:text-white transition-colors"
                          >
                           <ExternalLink className="h-3 w-3" />
                           {t('retailers_btn_map', 'Voir sur la carte')}
                         </a>
                       </div>
                     )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default RetailersPage;
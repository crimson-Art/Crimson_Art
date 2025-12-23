import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Droplet, PenSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductCarousel from '@/components/ProductCarousel';
import { useSettings } from '@/contexts/SettingsContext';
import { useLanguage } from '@/contexts/LanguageContext';

const HomePage = () => {
  const { settings } = useSettings();
  const { t, language } = useLanguage();
  const siteUrl = `https://crimsonart.example.com/${language}`;
  const ogImageUrl = settings.homepage_hero_image || `${siteUrl}/og-image.jpg`;

  return (
    <>
      <Helmet>
        <title>{settings.homepage_hero_title || t('hero_title', 'Crimson_Art - Bijoux Artisanaux')}</title>
        <meta name="description" content={settings.homepage_hero_subtitle || t('hero_subtitle', "Découvrez des bijoux artisanaux faits main.")} />
        <link rel="canonical" href={siteUrl} />
        <meta property="og:title" content={settings.homepage_hero_title || t('hero_title')} />
        <meta property="og:image" content={ogImageUrl} />
      </Helmet>

      <div className="pt-20">
        <section className="relative bg-black text-white py-20 md:py-32">
          {/* Background overlay if image exists */}
          {settings.homepage_hero_image && (
             <div className="absolute inset-0 z-0 opacity-40">
                <img src={settings.homepage_hero_image} alt="Hero Background" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
             </div>
          )}

          <div className="container mx-auto px-4 relative z-10">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                  {settings.homepage_hero_title || t('hero_title', 'L\'Art du Bijou')}
                </h1>
                <p className="text-lg text-stone-300 mb-8 max-w-lg">
                  {settings.homepage_hero_subtitle || t('hero_subtitle', "Découvrez nos créations uniques.")}
                </p>
                <Link to={`/${language}${settings.homepage_cta_url || "/boutique"}`}>
                  <Button className="bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8 py-6 text-lg">
                    {settings.homepage_cta_text || t('cta_discover', "Découvrir la Collection")}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </motion.div>

              {!settings.homepage_hero_image && (
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <img alt={t('hero_img_alt', 'Bague en argent faite main Le Manufacturum')} className="rounded-lg shadow-2xl w-full" src="https://images.unsplash.com/photo-1639059195353-ed7a81cc25ff" />
                </motion.div>
              )}
            </div>
          </div>
        </section>
        
        <section className="py-16 bg-stone-100">
            <div className="container mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">{t('home_new_arrivals', 'Nos Nouveautés')}</h2>
                    <p className="text-stone-600 max-w-2xl mx-auto">
                        {t('home_new_desc', 'Explorez nos dernières créations, conçues avec soin et passion.')}
                    </p>
                </motion.div>
                <ProductCarousel />
            </div>
        </section>

        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-4">{t('home_worlds_title', 'Trois Univers de Création')}</h2>
              <p className="text-stone-600 max-w-3xl mx-auto">
                {t('home_worlds_desc', 'Chaque pièce est une expression de notre savoir-faire, qu\'il soit ancestral ou moderne.')}
              </p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-10">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-center p-8 rounded-lg hover:shadow-xl transition-shadow border border-stone-200">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-5">
                  <Droplet className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{t('home_world_1_title', 'Créations Coulées')}</h3>
                <p className="text-stone-600">{t('home_world_1_desc', 'Précision semi-industrielle pour des designs audacieux.')}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center p-8 rounded-lg hover:shadow-xl transition-shadow border-2 border-amber-500 bg-amber-50">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-200 rounded-full mb-5">
                  <Sparkles className="h-8 w-8 text-amber-700" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{t('home_world_2_title', 'Fait Main à l\'Atelier')}</h3>
                <p className="text-stone-700">{t('home_world_2_desc', 'Pièces uniques de notre atelier.')}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="text-center p-8 rounded-lg hover:shadow-xl transition-shadow border border-stone-200">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-5">
                  <PenSquare className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold mb-3">{t('home_world_3_title', 'Fait Sur Commande')}</h3>
                <p className="text-stone-600">{t('home_world_3_desc', 'Votre histoire, notre création.')}</p>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-black text-white">
          <div className="container mx-auto px-4 text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">{t('newsletter_title', 'Rejoignez Notre Communauté')}</h2>
              <p className="text-stone-300 mb-8 max-w-2xl mx-auto">{t('newsletter_desc', 'Inscrivez-vous à notre newsletter pour recevoir nos nouveautés.')}</p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input type="email" placeholder={t('newsletter_placeholder', 'Votre email')} className="flex-1 px-4 py-3 rounded-md text-black focus:outline-none focus:ring-2 focus:ring-amber-500" />
                <Button className="bg-amber-500 hover:bg-amber-600 text-black font-semibold px-8">{t('newsletter_btn', 'S\'inscrire')}</Button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default HomePage;
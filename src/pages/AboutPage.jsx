import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Award, Leaf } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const AboutPage = () => {
  const { t } = useLanguage();
  const siteUrl = "https://crimsonart.example.com/a-propos";
  const ogImageUrl = `https://crimsonart.example.com/og-about-image.jpg`;

  return (
    <>
      <Helmet>
        <title>{t('about_page_title', 'À Propos - L\'Atelier Le Manufacturum | Crimson_Art')}</title>
        <meta name="description" content={t('about_page_desc', 'Découvrez notre histoire et nos valeurs. Le Manufacturum, un atelier de bijoux artisanaux écoresponsables faits en France avec passion.')} />
        <link rel="canonical" href={siteUrl} />
        <meta property="og:title" content={t('about_page_title')} />
        <meta property="og:description" content={t('about_page_desc')} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:url" content={siteUrl} />
      </Helmet>

      <div className="pt-20 min-h-screen bg-stone-50">
        <div className="bg-black text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-6xl font-bold mb-4"
            >
              {t('about_hero_title', 'Le Manufacturum')}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-stone-300 text-lg max-w-2xl mx-auto"
            >
              {t('about_hero_subtitle', 'L\'art de créer des bijoux uniques, façonnés avec passion et authenticité.')}
            </motion.p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <img alt={t('about_img_alt', 'Outils de bijoutier sur un établi')} className="rounded-lg shadow-xl w-full" src="https://images.unsplash.com/photo-1599071338288-49173359e0fd" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-4xl font-bold">{t('about_history_title', 'Notre Histoire')}</h2>
              <p className="text-stone-600 leading-relaxed">
                {t('about_history_p1', "Crimson_Art est une maison fondée en 2025, mais son créateur exerce sa passion depuis plusieurs années. Le Manufacturum est né d'une passion pour la création au sens large.")}
              </p>
              <p className="text-stone-600 leading-relaxed">
                {t('about_history_p2', "Chaque pièce réalisée par Crimson_Art est le fruit d'un travail minutieux. Nous sélectionnons avec soin nos matériaux en plébiscitant les matériaux écoresponsables.")}
              </p>
            </motion.div>
          </div>

          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold mb-10">{t('about_values_title', 'Nos Valeurs Fondamentales')}</h2>
            <div className="grid md:grid-cols-4 gap-8">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-center p-6 bg-white rounded-lg shadow-md">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-4">
                  <Heart className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{t('about_value_1_title', 'Passion')}</h3>
                <p className="text-stone-600 text-sm">{t('about_value_1_desc', 'Chaque bijou est créé avec amour et dévouement.')}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center p-6 bg-white rounded-lg shadow-md">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-4">
                  <Sparkles className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{t('about_value_2_title', 'Authenticité')}</h3>
                <p className="text-stone-600 text-sm">{t('about_value_2_desc', 'Des créations uniques, originales et signées.')}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="text-center p-6 bg-white rounded-lg shadow-md">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-4">
                  <Award className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{t('about_value_3_title', 'Qualité')}</h3>
                <p className="text-stone-600 text-sm">{t('about_value_3_desc', 'Matériaux nobles et savoir-faire artisanal.')}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }} className="text-center p-6 bg-white rounded-lg shadow-md">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-full mb-4">
                  <Leaf className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{t('about_value_4_title', 'Écoresponsabilité')}</h3>
                <p className="text-stone-600 text-sm">{t('about_value_4_desc', 'Un engagement pour des bijoux durables.')}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;
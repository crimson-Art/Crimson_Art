import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const ContactPage = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const { toast } = useToast();

  const siteUrl = "https://crimsonart.example.com/contact";
  const ogImageUrl = `https://crimsonart.example.com/og-contact-image.jpg`;

  const handleSubmit = (e) => {
    e.preventDefault();
    toast({
      title: t('contact_success_title', 'Message envoyé'),
      description: t('feature_not_implemented', '🚧 Cette fonctionnalité n\'est pas encore implémentée.'),
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <>
      <Helmet>
        <title>{t('contact_page_title', 'Contactez-nous - Crimson_Art')}</title>
        <meta name="description" content={t('contact_page_desc', 'Une question ou un projet de bijou personnalisé ? Contactez notre atelier.')} />
        <link rel="canonical" href={siteUrl} />
        <meta property="og:title" content={t('contact_page_title')} />
        <meta property="og:description" content={t('contact_page_desc')} />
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
              {t('contact_hero_title', 'Contactez-Nous')}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-stone-300 text-lg"
            >
              {t('contact_hero_subtitle', 'Nous sommes à votre écoute pour toute demande ou projet sur mesure.')}
            </motion.p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-4xl font-bold mb-6">{t('contact_info_title', 'Nos Coordonnées')}</h2>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="bg-amber-100 p-3 rounded-full">
                      <Mail className="h-6 w-6 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold block text-xl mb-1">{t('contact_label_email', 'Email')}</h3>
                      <a href="mailto:contact@crimsonart.fr" className="text-stone-600 hover:text-amber-600 transition-colors">
                        contact@crimsonart.fr
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="bg-amber-100 p-3 rounded-full">
                      <Phone className="h-6 w-6 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold block text-xl mb-1">{t('contact_label_phone', 'Téléphone')}</h3>
                      <a href="tel:+33123456789" className="text-stone-600 hover:text-amber-600 transition-colors">
                        +33 1 23 45 67 89
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="bg-amber-100 p-3 rounded-full">
                      <MapPin className="h-6 w-6 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold block text-xl mb-1">{t('contact_label_address', 'Adresse de l\'atelier')}</h3>
                      <p className="text-stone-600">
                        Le Manufacturum<br />
                        123 Rue de l'Artisanat<br />
                        75001 Paris, France
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg overflow-hidden shadow-lg h-80">
                <iframe
                  src="https://www.openstreetmap.org/export/embed.html?bbox=2.3414%2C48.8566%2C2.3514%2C48.8616&layer=mapnik&marker=48.8591%2C2.3464"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  title="Carte de localisation de l'atelier Le Manufacturum à Paris"
                ></iframe>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-lg p-8 shadow-lg"
            >
              <h2 className="text-4xl font-bold mb-6">{t('contact_form_title', 'Envoyez-nous un Message')}</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block font-semibold mb-2">{t('contact_field_name', 'Nom complet')}</label>
                  <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-3 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <div>
                  <label htmlFor="email" className="block font-semibold mb-2">{t('contact_field_email', 'Email')}</label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-4 py-3 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <div>
                  <label htmlFor="subject" className="block font-semibold mb-2">{t('contact_field_subject', 'Sujet')}</label>
                  <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleChange} required className="w-full px-4 py-3 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <div>
                  <label htmlFor="message" className="block font-semibold mb-2">{t('contact_field_message', 'Message')}</label>
                  <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows={6} className="w-full px-4 py-3 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"></textarea>
                </div>
                <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold py-6 text-lg">
                  <Send className="h-5 w-5 mr-2" />
                  {t('contact_btn_send', 'Envoyer le message')}
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactPage;
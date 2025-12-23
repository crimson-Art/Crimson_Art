import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Footer = () => {
  const { t, language } = useLanguage();
  const getLink = (path) => `/${language}${path}`;

  return (
    <footer className="bg-black text-stone-200 pt-12 pb-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <span className="text-3xl font-bold gold-text font-serif block mb-4">
              Crimson_Art
            </span>
            <p className="text-sm text-stone-400">
              {t('footer_tagline', 'Le Manufacturum - Bijoux artisanaux faits main en France.')}
            </p>
             <p className="text-xs text-stone-500 mt-2">{t('footer_brand_property', 'Propriété de la marque Crimson_Art')}</p>
          </div>

          <div>
            <span className="font-semibold mb-4 block text-lg">{t('footer_nav_title', 'Navigation')}</span>
            <nav className="flex flex-col space-y-2">
              <Link to={getLink("/boutique")} className="text-sm text-stone-400 hover:text-amber-500 transition-colors">
                {t('nav_shop', 'Boutique')}
              </Link>
              <Link to={getLink("/a-propos")} className="text-sm text-stone-400 hover:text-amber-500 transition-colors">
                {t('nav_about', 'À Propos')}
              </Link>
              <Link to={getLink("/blog")} className="text-sm text-stone-400 hover:text-amber-500 transition-colors">
                {t('nav_blog', 'Blog')}
              </Link>
              <Link to={getLink("/contact")} className="text-sm text-stone-400 hover:text-amber-500 transition-colors">
                {t('nav_contact', 'Contact')}
              </Link>
            </nav>
          </div>

          <div>
            <span className="font-semibold mb-4 block text-lg">{t('footer_info_title', 'Informations')}</span>
            <nav className="flex flex-col space-y-2">
              <span className="text-sm text-stone-400">{t('footer_delivery', 'Livraison')}</span>
              <span className="text-sm text-stone-400">{t('footer_secure_payment', 'Paiement sécurisé')}</span>
              <span className="text-sm text-stone-400">{t('footer_eco', 'Bijoux écoresponsables')}</span>
              <span className="text-sm text-stone-400">{t('footer_french_creation', 'Créations françaises')}</span>
            </nav>
          </div>

          <div>
            <span className="font-semibold mb-4 block text-lg">{t('footer_follow_us', 'Suivez-nous')}</span>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/silqer/" target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-amber-500 transition-colors" aria-label={t('footer_aria_instagram', 'Instagram de Crimson Art')}>
                <Instagram className="h-6 w-6" />
              </a>
              <a href="mailto:contact@crimsonart.fr" className="text-stone-400 hover:text-amber-500 transition-colors" aria-label={t('footer_aria_email', 'Envoyer un email à Crimson Art')}>
                <Mail className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-800 pt-6 text-center">
          <p className="text-sm text-stone-400">
            © 2025 Crimson_Art - Le Manufacturum. {t('footer_rights', 'Tous droits réservés.')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
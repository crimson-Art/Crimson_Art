import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Menu, X, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

const Header = ({ setIsCartOpen }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { cartItems } = useCart();
  const { user, signOut } = useAuth();
  const { language, t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper to generate localized links
  const getLink = (path) => {
    return `/${language}${path}`;
  };

  const navLinks = [
    { path: '/', label: t('nav_home', 'Accueil') },
    { path: '/boutique', label: t('nav_shop', 'Boutique') },
    { path: '/a-propos', label: t('nav_about', 'À Propos') },
    { path: '/blog', label: t('nav_blog', 'Blog') },
    { path: '/contact', label: t('nav_contact', 'Contact') },
  ];

  // Sécurisation ici : toujours réduire sur un tableau
  const safeCartItems = cartItems ?? [];
  const cartItemCount = safeCartItems.reduce(
    (sum, item) => sum + (item.quantity ?? 0),
    0
  );

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-black/95 backdrop-blur-md shadow-lg' : 'bg-black'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to={`/${language}`} className="flex items-center space-x-2">
            <span className="text-2xl md:text-3xl font-bold gold-text font-serif">
              Crimson_Art
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={getLink(link.path)}
                className={`text-sm font-medium transition-colors hover:text-amber-500 ${
                  location.pathname === getLink(link.path)
                    ? 'text-amber-500'
                    : 'text-stone-200'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-2">
            <LanguageSwitcher />

            {user ? (
              <>
                <Link to={getLink('/mon-compte')}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-stone-200 hover:text-amber-500"
                    title={t('nav_account', 'Mon Compte')}
                  >
                    <User className="h-5 w-5" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={signOut}
                  className="text-stone-200 hover:text-amber-500"
                  title={t('nav_logout', 'Déconnexion')}
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </>
            ) : (
              <Link to={getLink('/connexion')}>
                <Button
                  variant="ghost"
                  className="text-stone-200 hover:text-amber-500 hidden sm:flex"
                >
                  {t('nav_login', 'Connexion')}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-stone-200 hover:text-amber-500 sm:hidden"
                  title={t('nav_login', 'Connexion')}
                >
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            )}

            <div className="relative">
              <Button
                onClick={() => setIsCartOpen(true)}
                variant="ghost"
                size="icon"
                className="text-stone-200 hover:text-amber-500"
                title={t('nav_cart', 'Panier')}
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-black text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {cartItemCount}
                  </span>
                )}
              </Button>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-stone-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              title={t('nav_menu', 'Menu')}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black border-t border-stone-800"
          >
            <nav className="container mx-auto px-4 py-4 flex flex-col space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={getLink(link.path)}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-sm font-medium transition-colors hover:text-amber-500 ${
                    location.pathname === getLink(link.path)
                      ? 'text-amber-500'
                      : 'text-stone-200'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
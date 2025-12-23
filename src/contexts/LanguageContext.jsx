import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getTranslations } from '@/api/translationApi';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { LANGUAGES, DEFAULT_LANGUAGE, FALLBACK_CHAIN } from '@/config/languages';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [translations, setTranslations] = useState({});
  const [fallbackTranslations, setFallbackTranslations] = useState({});
  const [loading, setLoading] = useState(true);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Helper to verify if a lang code is supported
  const isSupported = (code) => LANGUAGES.some(l => l.code === code);

  // Helper to get browser language
  const getBrowserLanguage = () => {
    const browserLang = (navigator.language || navigator.userLanguage).split('-')[0];
    return isSupported(browserLang) ? browserLang : DEFAULT_LANGUAGE;
  };

  useEffect(() => {
    const initLanguage = async () => {
      // 1. Check URL first (e.g., /en/...)
      const pathSegments = location.pathname.split('/');
      const urlLang = pathSegments[1]; 

      let currentLang = DEFAULT_LANGUAGE;

      if (urlLang && isSupported(urlLang)) {
        currentLang = urlLang;
      } else {
        // 2. Check localStorage
        const storedLang = localStorage.getItem('app_language');
        if (storedLang && isSupported(storedLang)) {
          currentLang = storedLang;
        } else {
          // 3. Check Browser
          currentLang = getBrowserLanguage();
        }
      }

      setLanguage(currentLang);
      localStorage.setItem('app_language', currentLang);

      // Fetch translations
      await loadTranslations(currentLang);
      setLoading(false);
    };

    initLanguage();
  }, [location.pathname]);

  // Sync with user profile on login
  useEffect(() => {
    const syncProfileLanguage = async () => {
      if (!user) return;
      
      // Get user preference from DB
      const { data } = await supabase
        .from('profiles')
        .select('language')
        .eq('id', user.id)
        .single();
        
      if (data?.language && isSupported(data.language) && data.language !== language) {
         // If DB has a different preference, should we switch? 
         // Usually local action overrides, but on initial load, DB wins.
         // For now, we update DB with current local selection to keep them in sync
         await supabase.from('profiles').update({ language }).eq('id', user.id);
      } else if (!data?.language) {
         // Save current preference if none exists
         await supabase.from('profiles').update({ language }).eq('id', user.id);
      }
    };
    
    syncProfileLanguage();
  }, [user, language]);

  const loadTranslations = async (lang) => {
    // Load main language
    const transData = await getTranslations(lang);
    setTranslations(transData);

    // Load fallbacks (Fr and En) if current is not one of them
    // Or just load all fallbacks defined in config
    const fallbacks = {};
    for (const fbLang of FALLBACK_CHAIN) {
        if (fbLang !== lang) {
            const fbData = await getTranslations(fbLang);
            fallbacks[fbLang] = fbData;
        }
    }
    setFallbackTranslations(fallbacks);
  };

  const switchLanguage = async (newLang) => {
    if (!isSupported(newLang) || newLang === language) return;
    
    setLoading(true);
    setLanguage(newLang);
    localStorage.setItem('app_language', newLang);

    // Update Profile if logged in
    if (user) {
        await supabase.from('profiles').update({ language: newLang }).eq('id', user.id);
    }

    // Fetch new translations
    await loadTranslations(newLang);
    
    // Update URL
    const currentPath = location.pathname;
    const segments = currentPath.split('/');
    
    // If current path has a lang prefix, replace it
    if (segments[1] && isSupported(segments[1])) {
      segments[1] = newLang;
      navigate(segments.join('/'));
    } else {
      // Add prefix
      navigate(`/${newLang}${currentPath === '/' ? '' : currentPath}`);
    }
    
    setLoading(false);
  };

  // Translation function with Fallback Chain
  const t = (key, defaultText = '') => {
    // 1. Current Language
    if (translations[key]) return translations[key];

    // 2. Fallback Chain
    for (const fbLang of FALLBACK_CHAIN) {
        if (fallbackTranslations[fbLang] && fallbackTranslations[fbLang][key]) {
            return fallbackTranslations[fbLang][key];
        }
    }

    // 3. Default Text provided in call
    if (defaultText) return defaultText;

    // 4. Key itself (last resort)
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, switchLanguage, t, loading, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};
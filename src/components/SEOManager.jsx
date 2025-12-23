import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useSettings } from '@/contexts/SettingsContext';

const SEOManager = () => {
  const { settings } = useSettings();

  // Handle Favicon
  useEffect(() => {
    if (settings.favicon_url) {
      // Remove existing favicons
      const existingFavicons = document.querySelectorAll("link[rel*='icon']");
      existingFavicons.forEach(el => el.remove());

      // Add new favicon
      const link = document.createElement('link');
      link.type = 'image/x-icon';
      link.rel = 'shortcut icon';
      link.href = settings.favicon_url;
      document.head.appendChild(link);
    }
  }, [settings.favicon_url]);

  // Handle Google Analytics
  useEffect(() => {
    if (settings.seo_google_analytics_id) {
       // Check if script already exists
       if (!document.getElementById('ga-script')) {
          const script = document.createElement('script');
          script.id = 'ga-script';
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtag/js?id=${settings.seo_google_analytics_id}`;
          document.head.appendChild(script);

          const inlineScript = document.createElement('script');
          inlineScript.innerHTML = `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${settings.seo_google_analytics_id}');
          `;
          document.head.appendChild(inlineScript);
       }
    }
  }, [settings.seo_google_analytics_id]);

  return (
    <Helmet>
       {/* Global Meta Tags */}
       {settings.site_name && <meta property="og:site_name" content={settings.site_name} />}
       {settings.seo_og_image && <meta property="og:image" content={settings.seo_og_image} />}
       {settings.seo_meta_description_template && <meta name="description" content={settings.seo_meta_description_template} />}
       
       {/* Social Links as meta data for reference if needed */}
       {settings.social_facebook && <meta property="social:facebook" content={settings.social_facebook} />}
       {settings.social_instagram && <meta property="social:instagram" content={settings.social_instagram} />}
       {settings.social_twitter && <meta property="social:twitter" content={settings.social_twitter} />}
    </Helmet>
  );
};

export default SEOManager;
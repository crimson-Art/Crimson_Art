import React from 'react';
import { useSettings } from '@/contexts/SettingsContext';

const GlobalStyles = () => {
  const settingsContext = useSettings();
  const settings = settingsContext?.settings || {};
  const loading = settingsContext?.loading || false;

  if (loading) return null;

  // Couleurs avec fallbacks de sécurité
  const primaryColor = settings.primary_color || '#f59e0b';
  const secondaryColor = settings.secondary_color || '#1c1917';
  const cardBgColor = settings.card_bg_color || '#1c1917';
  const titleColor = settings.text_title_color || '#ffffff';
  const descColor = settings.text_desc_color || '#a8a29e';
  const priceColor = settings.product_price_color || '#f59e0b';
  const productNameColor = settings.product_name_color || '#ffffff';
  const cartBtnBg = settings.cart_btn_bg_color || '#f59e0b';
  const cartBtnText = settings.cart_btn_text_color || '#000000';

  // Polices
  let uploadedFonts = [];
  try {
    const fontsData = settings.fonts_json || "[]";
    uploadedFonts = typeof fontsData === 'string' ? JSON.parse(fontsData) : fontsData;
  } catch (e) { uploadedFonts = []; }

  const fontHeadingChoice = settings.font_heading || 'serif';
  const fontBodyChoice = settings.font_body || 'sans-serif';

  const getFontFamily = (name) => {
    if (!name) return 'sans-serif';
    const isCustom = uploadedFonts.find(f => f.name.trim() === name.trim());
    return isCustom ? `'${name.trim()}'` : name;
  };

  return (
    <style dangerouslySetInnerHTML={{
      __html: `
        /* FIX APPLE & MOBILE RESET */
        html { 
          -webkit-text-size-adjust: 100%; 
          height: -webkit-fill-available;
        }
        
        body { 
          margin: 0;
          background-color: #0c0a09;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          min-height: 100vh;
          min-height: -webkit-fill-available;
        }

        :root {
          --primary: ${primaryColor};
          --secondary: ${secondaryColor};
          --card-bg: ${cardBgColor};
          --title-color: ${titleColor};
          --desc-color: ${descColor};
          --price-color: ${priceColor};
          --product-name-color: ${productNameColor};
          --cart-btn-bg: ${cartBtnBg};
          --cart-btn-text: ${cartBtnText};
          --font-heading: ${getFontFamily(fontHeadingChoice)}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          --font-body: ${getFontFamily(fontBodyChoice)}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }

        /* CHARGEMENT POLICES */
        ${uploadedFonts.map(font => `
          @font-face {
            font-family: '${font.name.trim()}';
            src: url('${font.url}') format('woff2');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }
        `).join('\n')}

        /* APPLICATION GLOBALE */
        h1, h2, h3, h4, h5, h6, .font-heading { 
          font-family: var(--font-heading) !important;
          color: var(--title-color) !important;
        }
        
        body, p, span, div, li, a, button, input, textarea { 
          font-family: var(--font-body) !important;
        }

        p { color: var(--desc-color); }

        /* FIX POUR LES BOUTONS SUR IOS */
        button, input[type="submit"] {
          -webkit-appearance: none;
          border-radius: 0.375rem;
        }

        /* FIX NOTIFICATIONS */
        [role="status"] {
          background-color: #1c1917 !important;
          color: white !important;
          border: 1px solid #44403c !important;
        }
      `
    }} />
  );
};

export default GlobalStyles;
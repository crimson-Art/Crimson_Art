import { useEffect } from 'react';
import { useSettings } from '@/contexts/SettingsContext';

export const useApplyActiveFont = () => {
  const { settings, loading } = useSettings();

  useEffect(() => {
    if (loading) return;

    const activeFontName = settings['active_font_name'];
    const fontsJson = settings['fonts_json'];

    // If no active font is selected, we clean up any previously injected styles
    if (!activeFontName || !fontsJson) {
        document.body.style.removeProperty('font-family');
        const existingStyle = document.getElementById('active-font-style');
        if (existingStyle) existingStyle.remove();
        return;
    }

    let fonts = [];
    try {
        fonts = JSON.parse(fontsJson);
    } catch (e) {
        // Silently fail if JSON is invalid
        return;
    }
    
    if (!Array.isArray(fonts)) return;

    const font = fonts.find(f => f.name === activeFontName);
    if (!font || !font.url) return;

    // Inject @font-face via a style element in head
    const styleId = 'active-font-style';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
    }

    const fontFace = `
        @font-face {
            font-family: '${font.name}';
            src: url('${font.url}') format('${font.format || 'woff2'}');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
        }
    `;
    
    styleEl.textContent = fontFace;

    // Apply to body
    // We set it directly on the body style to override inherited defaults
    document.body.style.fontFamily = `'${font.name}', sans-serif`;

  }, [settings, loading]);
};
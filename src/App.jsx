import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ChatBot from '@/components/ChatBot';
import ShoppingCart from '@/components/ShoppingCart';
import { AuthProvider, useAuth } from '@/contexts/SupabaseAuthContext';
import { CartProvider } from '@/hooks/useCart.jsx';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { SessionProvider } from '@/contexts/SessionContext';
import { getSettingByKey } from '@/api/settingsApi';
import GlobalStyles from '@/components/GlobalStyles';
import SEOManager from '@/components/SEOManager';
import { useApplyActiveFont } from '@/hooks/useApplyActiveFont';

// Lazy loading pages
const HomePage = lazy(() => import('@/pages/HomePage'));
const ShopPage = lazy(() => import('@/pages/ShopPage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const BlogPage = lazy(() => import('@/pages/BlogPage'));
const BlogPostPage = lazy(() => import('@/pages/BlogPostPage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const RetailersPage = lazy(() => import('@/pages/RetailersPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const SignupPage = lazy(() => import('@/pages/SignupPage'));
const AccountPage = lazy(() => import('@/pages/AccountPage'));
const SuccessPage = lazy(() => import('@/pages/SuccessPage'));
const MaintenancePage = lazy(() => import('@/pages/MaintenancePage'));
const CustomOrderPage = lazy(() => import('@/pages/CustomOrderPage'));

// Admin Pages
const AdminPage = lazy(() => import('@/pages/AdminPage'));
const BlogManagementPage = lazy(() => import('@/pages/admin/BlogManagementPage'));
const UsersManagementPage = lazy(() => import('@/pages/admin/UsersManagementPage'));
const ProductsManagementPage = lazy(() => import('@/pages/admin/ProductsManagementPage'));
const SettingsManagementPage = lazy(() => import('@/pages/admin/SettingsManagementPage'));
const RetailersManagementPage = lazy(() => import('@/pages/admin/RetailersManagementPage'));
const TranslationManagementPage = lazy(() => import('@/pages/admin/TranslationManagementPage'));
const PromoCodesManagementPage = lazy(() => import('@/pages/admin/PromoCodesManagementPage'));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-stone-900">
    <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-amber-500"></div>
  </div>
);

// Redirect to default language
const LanguageRedirect = () => {
  const location = useLocation();
  const savedLang = typeof localStorage !== 'undefined' ? localStorage.getItem('app_language') : null;
  const browserLang = typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en';
  const lang = savedLang || (browserLang.startsWith('fr') ? 'fr' : 'en');
  
  if (location.pathname.startsWith('/admin')) {
      return <Navigate to={`/${lang}${location.pathname}`} replace />;
  }
  
  const targetPath = `/${lang}${location.pathname === '/' ? '' : location.pathname}`;
  return <Navigate to={targetPath} replace />;
};

// ProtectedRoute component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const { language } = useLanguage();
  
  if (loading) return <LoadingFallback />;
  return user ? children : <Navigate to={`/${language}/connexion`} replace />;
};

// AdminRoute component
const AdminRoute = ({ children }) => {
  const { user, profile, loading } = useAuth();
  const { language } = useLanguage();
  
  if (loading) return <LoadingFallback />;
  
  if (!user) return <Navigate to={`/${language}/connexion`} replace />;
  if (!profile || profile.role !== 'admin') return <Navigate to={`/${language}/mon-compte`} replace />;
  
  return children;
};

// Simple 404 Page
const NotFoundPage = () => {
  const { language } = useLanguage();
  return (
    <div className="pt-20 min-h-screen flex flex-col items-center justify-center text-center p-6 bg-stone-900">
      <h1 className="text-4xl font-bold mb-4 text-white">404 - Page non trouvée</h1>
      <p className="text-lg text-stone-300">La page que vous recherchez n'existe pas.</p>
      <a href={`/${language}`} className="mt-6 text-amber-500 hover:text-amber-400 transition-colors">
        Retour à l'accueil
      </a>
    </div>
  );
};

// Component to wrap routes that need session management
const AppContent = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [checkingMaintenance, setCheckingMaintenance] = useState(true);
  const { profile, loading: authLoading } = useAuth();
  
  // Apply active font if selected in settings
  useApplyActiveFont();

  useEffect(() => {
    const checkMaintenance = async () => {
      try {
        const { data } = await getSettingByKey('maintenance_mode');
        setMaintenanceMode(data?.value === 'true' || data?.value === true);
      } catch (err) {
        console.error("Failed to check maintenance mode", err);
      } finally {
        setCheckingMaintenance(false);
      }
    };
    checkMaintenance();
  }, []);

  if (authLoading || checkingMaintenance) {
    return <LoadingFallback />;
  }

  const isAdmin = profile?.role === 'admin';
  if (maintenanceMode && !isAdmin) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <GlobalStyles />
        <SEOManager />
        <MaintenancePage />
      </Suspense>
    );
  }

  return (
    <SessionProvider>
      <div className="min-h-screen flex flex-col bg-stone-900 text-white">
        <GlobalStyles />
        <SEOManager />
        
        {isAdmin && maintenanceMode && (
          <div className="bg-red-600 text-white text-xs font-bold text-center py-1 px-4 fixed top-0 w-full z-[60]">
            MODE MAINTENANCE ACTIVÉ (Visible uniquement par les administrateurs)
          </div>
        )}
        <Header setIsCartOpen={setIsCartOpen} />
        <main className={`flex-grow ${isAdmin && maintenanceMode ? 'pt-28' : 'pt-20'}`}>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Root Redirects */}
              <Route path="/" element={<LanguageRedirect />} />
              <Route path="/admin/*" element={<LanguageRedirect />} />
              
              {/* Main Language Route Wrapper */}
              <Route path="/:lang">
                <Route index element={<HomePage />} />
                <Route path="boutique" element={<ShopPage />} />
                <Route path="produit/:id" element={<ProductDetailPage />} />
                <Route path="a-propos" element={<AboutPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:id" element={<BlogPostPage />} />
                <Route path="panier" element={<CartPage />} />
                <Route path="nos-creations-en-boutique" element={<RetailersPage />} />
                <Route path="connexion" element={<LoginPage />} />
                <Route path="inscription" element={<SignupPage />} />
                <Route path="success" element={<SuccessPage />} />
                <Route path="maintenance" element={<MaintenancePage />} />
                <Route path="sur-mesure" element={<CustomOrderPage />} />
                
                <Route path="mon-compte" element={
                  <ProtectedRoute>
                    <AccountPage />
                  </ProtectedRoute>
                } />

                {/* Admin Routes nested inside language */}
                <Route path="admin/*" element={
                    <AdminRoute>
                        <Routes>
                            <Route index element={<AdminPage />} />
                            <Route path="blog" element={<BlogManagementPage />} />
                            <Route path="users" element={<UsersManagementPage />} />
                            <Route path="products" element={<ProductsManagementPage />} />
                            <Route path="settings" element={<SettingsManagementPage />} />
                            <Route path="retailers" element={<RetailersManagementPage />} />
                            <Route path="translations" element={<TranslationManagementPage />} />
                            <Route path="promos" element={<PromoCodesManagementPage />} />
                        </Routes>
                    </AdminRoute>
                } />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <ChatBot />
        <ShoppingCart isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} />
        <Toaster />
      </div>
    </SessionProvider>
  );
};

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <SettingsProvider>
          <LanguageProvider>
            <CartProvider>
              <AppContent />
            </CartProvider>
          </LanguageProvider>
        </SettingsProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
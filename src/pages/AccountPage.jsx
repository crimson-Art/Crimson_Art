import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';
import { User, Package, LogOut, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

const AccountPage = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const handleSignOut = async () => {
    await signOut();
    navigate(`/${language}/connexion`);
  };

  return (
    <>
      <Helmet>
        <title>Mon Compte - Crimson_Art</title>
        <meta name="description" content="Gérez votre compte Crimson_Art et consultez vos commandes." />
      </Helmet>

      <div className="min-h-screen bg-stone-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-black/40 backdrop-blur-sm border border-stone-800 rounded-xl p-8 mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-stone-800 pb-8 mb-8">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-stone-800 flex items-center justify-center border border-stone-700">
                  <User className="h-8 w-8 text-amber-500" />
                </div>
                <div>
                  <h1 className="text-2xl font-serif text-amber-500">Mon Profil</h1>
                  <p className="text-stone-400">{user?.email}</p>
                  {profile?.role === 'admin' && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-900/50 text-amber-400 border border-amber-700/50 mt-2">
                      Administrateur
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3">
                {profile?.role === 'admin' && (
                  <Button 
                    variant="outline" 
                    className="border-amber-600 text-amber-500 hover:bg-amber-900/20 hover:text-amber-400"
                    onClick={() => navigate(`/${language}/admin`)}
                  >
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Administration
                  </Button>
                )}
                <Button 
                  variant="destructive" 
                  className="bg-red-900/20 border border-red-900 text-red-400 hover:bg-red-900/40"
                  onClick={handleSignOut}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Se déconnecter
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="bg-stone-900/50 rounded-lg p-6 border border-stone-800/50">
                <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                  <User className="h-4 w-4 text-stone-400" />
                  Informations Personnelles
                </h2>
                <div className="space-y-3 text-stone-300 text-sm">
                  <div>
                    <span className="block text-xs text-stone-500 uppercase tracking-wider mb-1">Nom complet</span>
                    <p>{profile?.full_name || 'Non renseigné'}</p>
                  </div>
                  <div>
                    <span className="block text-xs text-stone-500 uppercase tracking-wider mb-1">Email</span>
                    <p>{user?.email}</p>
                  </div>
                  <div>
                    <span className="block text-xs text-stone-500 uppercase tracking-wider mb-1">Date d'inscription</span>
                    <p>{new Date(user?.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</p>
                  </div>
                </div>
              </div>

              <div className="bg-stone-900/50 rounded-lg p-6 border border-stone-800/50">
                <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                  <Package className="h-4 w-4 text-stone-400" />
                  Mes Commandes
                </h2>
                <div className="text-center py-8 text-stone-500 text-sm">
                  <p>Aucune commande pour le moment.</p>
                  <Button 
                    variant="link" 
                    className="text-amber-500 hover:text-amber-400 mt-2"
                    onClick={() => navigate(`/${language}/boutique`)}
                  >
                    Découvrir la boutique
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default AccountPage;
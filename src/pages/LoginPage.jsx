import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { signIn, profile } = useAuth(); // Get profile from useAuth

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await signIn(email, password);
    if (error) {
      toast({
        title: 'Erreur de connexion',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Connexion réussie !',
        description: 'Heureux de vous revoir.',
      });
      // Check if the user's profile has admin role
      if (profile?.role === 'admin') { // Use profile.role
          navigate('/admin');
      } else {
          navigate('/mon-compte');
      }
    }
    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Connexion - Crimson_Art</title>
        <meta name="description" content="Connectez-vous à votre compte Crimson_Art pour accéder à votre historique d'achats et vos points de fidélité." />
      </Helmet>
      <div className="pt-20 min-h-screen flex items-center justify-center bg-stone-100 p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-lg shadow-2xl p-8"
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 text-stone-900">Connexion</h1> {/* Changed to text-stone-900 */}
            <p className="text-stone-700">Accédez à votre espace personnel.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block font-semibold mb-2 text-stone-700">Email</label>
              <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-3 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-stone-900" /> {/* Added text-stone-900 */}
            </div>
            <div>
              <label htmlFor="password" className="block font-semibold mb-2 text-stone-700">Mot de passe</label>
              <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-3 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 text-stone-900" /> {/* Added text-stone-900 */}
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold py-6 text-lg">
              {loading ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <LogIn className="h-5 w-5 mr-2" />}
              Se connecter
            </Button>
          </form>
          <div className="text-center mt-6">
            <p className="text-stone-600">
              Pas encore de compte ?{' '}
              <Link to="/inscription" className="font-semibold text-amber-600 hover:underline">
                Inscrivez-vous
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LoginPage;
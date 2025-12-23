import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { SESSION_CONFIG } from '@/config/sessionConfig';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Function to fetch user profile
  const fetchProfile = useCallback(async (currentUser) => {
    if (!currentUser) {
      setProfile(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching profile:', error);
      }
      setProfile(data);
    } catch (error) {
      console.error('Unexpected error fetching profile:', error);
      setProfile(null);
    }
  }, []);

  const handleSession = useCallback(
    async (currentSession) => {
      setSession(currentSession);
      const currentUser = currentSession?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        await fetchProfile(currentUser);
      } else {
        setProfile(null);
      }

      setLoading(false);
    },
    [fetchProfile]
  );

  useEffect(() => {
    let mounted = true;

    const getSession = async () => {
      try {
        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession();
        if (mounted) {
          await handleSession(initialSession);
        }
      } catch (error) {
        console.error('Error getting session:', error);
        if (mounted) setLoading(false);
      }
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      if (
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED' ||
        event === 'TOKEN_REFRESHED'
      ) {
        await handleSession(newSession);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
        localStorage.removeItem(SESSION_CONFIG.STORAGE_KEY);
      } else {
        setSession(newSession);
        setUser(newSession?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [handleSession]);

  const signUp = useCallback(
    async (email, password, options) => {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options,
        });

        if (error) {
          toast({
            variant: 'destructive',
            title: "Échec de l'inscription",
            description: error.message || 'Une erreur est survenue',
          });
        } else {
          toast({
            title: 'Inscription réussie !',
            description:
              'Veuillez vérifier votre email pour confirmer votre compte.',
          });
        }

        return { data, error };
      } catch (error) {
        console.error('Signup exception:', error);
        return { data: null, error };
      }
    },
    [toast]
  );

  const signIn = useCallback(
    async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast({
          variant: 'destructive',
          title: 'Échec de la connexion',
          description: 'Email ou mot de passe incorrect.',
        });
      } else {
        toast({
          title: 'Connexion réussie',
          description: 'Ravi de vous revoir !',
        });
        localStorage.setItem(
          SESSION_CONFIG.STORAGE_KEY,
          Date.now().toString()
        );
      }

      return { data, error };
    },
    [toast]
  );

  const signOut = useCallback(async () => {
    try {
      const { error } = await supabase.auth.signOut();

      // Cas fréquent : la session n'existe déjà plus côté Supabase.
      if (
        error &&
        typeof error.message === 'string' &&
        error.message.includes(
          'Session from session_id claim in JWT does not exist'
        )
      ) {
        // On ignore cette erreur et on considère la déconnexion comme réussie.
      } else if (error) {
        throw error;
      }

      setProfile(null);
      setUser(null);
      setSession(null);
      localStorage.removeItem(SESSION_CONFIG.STORAGE_KEY);

      toast({
        title: 'Déconnexion réussie',
        description: 'À bientôt !',
      });

      return { error: null };
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erreur lors de la déconnexion',
        description: error.message || 'Une erreur est survenue',
      });
      return { error };
    }
  }, [toast]);

  const value = useMemo(
    () => ({
      user,
      profile,
      session,
      loading,
      signUp,
      signIn,
      signOut,
      fetchProfile,
    }),
    [user, profile, session, loading, signUp, signIn, signOut, fetchProfile]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
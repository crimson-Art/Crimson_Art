import React, { createContext, useContext, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { SESSION_CONFIG } from '@/config/sessionConfig';
import { useNavigate } from 'react-router-dom';

const SessionContext = createContext();

export const SessionProvider = ({ children }) => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // Refs to avoid dependency cycles in effects
  const lastActivityRef = useRef(Date.now());
  const intervalRef = useRef(null);

  // Helper to get stored timestamp
  const getStoredActivity = () => {
    const stored = localStorage.getItem(SESSION_CONFIG.STORAGE_KEY);
    return stored ? parseInt(stored, 10) : Date.now();
  };

  // Helper to update stored timestamp
  const updateStoredActivity = (timestamp) => {
    localStorage.setItem(SESSION_CONFIG.STORAGE_KEY, timestamp.toString());
    lastActivityRef.current = timestamp;
  };

  // The Sliding Window Mechanism
  const handleActivity = useCallback(() => {
    // Throttle: only update if more than 1 second has passed to improve performance
    const now = Date.now();
    if (now - lastActivityRef.current > 1000) {
      updateStoredActivity(now);
    }
  }, []);

  // Check for expiration
  const checkSession = useCallback(async () => {
    if (!user) return; // No need to check if not logged in

    const now = Date.now();
    const lastActive = getStoredActivity();
    const maxAge = SESSION_CONFIG.TIMEOUT_MINUTES * 60 * 1000;

    if (now - lastActive > maxAge) {
      // Session expired
      console.warn('Session expired due to inactivity');
      
      // Clear interval to stop further checks
      if (intervalRef.current) clearInterval(intervalRef.current);
      
      // Clean up storage
      localStorage.removeItem(SESSION_CONFIG.STORAGE_KEY);
      
      // Force Sign Out
      await signOut();
      
      toast({
        title: "Session Expirée",
        description: "Vous avez été déconnecté après 30 minutes d'inactivité par mesure de sécurité.",
        variant: "destructive"
      });
      
      navigate('/connexion');
    }
  }, [user, signOut, toast, navigate]);

  // Setup Event Listeners
  useEffect(() => {
    if (!user) return;

    // Initialize session start time on mount/login
    const now = Date.now();
    // Only set if not already set (preserve session across refreshes)
    if (!localStorage.getItem(SESSION_CONFIG.STORAGE_KEY)) {
        updateStoredActivity(now);
    } else {
        lastActivityRef.current = getStoredActivity();
    }

    // Attach listeners
    const events = SESSION_CONFIG.ACTIVITY_EVENTS;
    events.forEach(event => window.addEventListener(event, handleActivity));

    // Start Check Interval
    intervalRef.current = setInterval(checkSession, SESSION_CONFIG.CHECK_INTERVAL_MS);

    // Initial check immediately
    checkSession();

    return () => {
      events.forEach(event => window.removeEventListener(event, handleActivity));
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [user, handleActivity, checkSession]);

  return (
    <SessionContext.Provider value={{}}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => useContext(SessionContext);
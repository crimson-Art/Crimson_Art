import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Instagram, Mail, Settings, Hammer } from 'lucide-react';
import { getSettingByKey } from '@/api/settingsApi';
import { Loader2 } from 'lucide-react';

const MaintenancePage = () => {
  const [content, setContent] = useState({
    title: 'Site en Maintenance',
    message: 'Nous apportons quelques améliorations à notre boutique. Nous serons de retour très bientôt.',
    date: 'Bientôt',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const [titleData, msgData, dateData] = await Promise.all([
          getSettingByKey('maintenance_title'),
          getSettingByKey('maintenance_message'),
          getSettingByKey('maintenance_date')
        ]);
        
        setContent({
          title: titleData.data?.value || 'Site en Maintenance',
          message: msgData.data?.value || 'Nous apportons quelques améliorations à notre boutique.',
          date: dateData.data?.value || 'Bientôt'
        });
      } catch (err) {
        console.error("Using default maintenance content", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchContent();
  }, []);

  if (loading) return <div className="h-screen bg-stone-900 flex items-center justify-center text-amber-500"><Loader2 className="animate-spin h-10 w-10" /></div>;

  return (
    <>
      <Helmet>
        <title>{content.title} - Crimson_Art</title>
        <meta name="description" content="Site en maintenance. Nous serons de retour bientôt." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="min-h-screen w-full bg-stone-900 text-white flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-amber-900/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-red-900/10 rounded-full blur-[100px] pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, y: -50, scale: 0.9 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.7, ease: "easeOut" }} 
          className="relative z-10 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8 md:p-12 max-w-2xl w-full"
        >
          <motion.div 
            className="mb-8 inline-block p-4 rounded-full bg-amber-500/10 border border-amber-500/20"
            animate={{ rotate: [0, 10, -10, 0] }} 
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Hammer className="h-12 w-12 text-amber-500" />
          </motion.div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-amber-500 font-serif mb-6 leading-tight">
            {content.title}
          </h1>
          
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-amber-700 to-transparent mx-auto mb-6"></div>
          
          <p className="text-stone-300 text-lg mb-8 leading-relaxed font-light">
            {content.message}
          </p>
          
          <div className="bg-white/5 rounded-xl border border-white/5 p-6 mb-8 transform hover:scale-105 transition-transform duration-300">
            <p className="text-stone-400 text-sm uppercase tracking-widest mb-2 font-medium">Retour prévu le</p>
            <p className="text-2xl font-bold text-white tracking-wide">{content.date}</p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <p className="text-stone-500 text-sm">En attendant, gardons le contact :</p>
            <div className="flex justify-center space-x-6">
              <motion.a 
                whileHover={{ scale: 1.1, color: '#f59e0b' }} 
                href="https://www.instagram.com/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-stone-400 hover:text-amber-500 transition-colors bg-stone-800 p-3 rounded-full hover:bg-stone-700"
                title="Instagram"
              >
                <Instagram className="h-6 w-6" />
              </motion.a>
              <motion.a 
                whileHover={{ scale: 1.1, color: '#f59e0b' }} 
                href="mailto:contact@crimsonart.fr" 
                className="text-stone-400 hover:text-amber-500 transition-colors bg-stone-800 p-3 rounded-full hover:bg-stone-700"
                title="Email"
              >
                <Mail className="h-6 w-6" />
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};
export default MaintenancePage;
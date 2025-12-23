import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getBlogPosts } from '@/api/blogApi';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const BlogPage = () => {
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const { data, error } = await getBlogPosts();
        if (error) {
          setError('Échec du chargement des articles.');
          toast({
            title: 'Erreur',
            description: "Nous n'avons pas pu charger les articles de blog.",
            variant: 'destructive'
          });
        } else {
          setBlogPosts(data || []);
        }
      } catch (err) {
        console.error("Exception fetching posts:", err);
        setError('Une erreur est survenue.');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [toast]);

  const formatDate = dateString => {
    if (!dateString) return '';
    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return new Date(dateString).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', options);
  };

  return (
    <>
      <Helmet>
        <title>Blog - Symbolique et Tendances Bijoux | Crimson_Art</title>
        <meta name="description" content="Découvrez nos articles sur la symbolique des bijoux, les tendances du marché et l'univers de la bijouterie artisanale." />
      </Helmet>

      <div className="pt-20 min-h-screen bg-stone-900 text-white">
        {/* Hero Section */}
        <div className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center opacity-20"></div>
          <div className="relative z-10 container mx-auto px-4 text-center">
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-6xl font-bold gold-text font-serif mb-6">
              Le Journal
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-stone-300 text-xl max-w-2xl mx-auto font-light">
                Venez explorer mon univers de créations inspirées de la joaillerie, de l'histoire ainsi que des mythes et légendes du monde entier.
            </motion.p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-16">
          {loading ? (
             <div className="flex items-center justify-center text-center py-20">
               <Loader2 className="h-16 w-16 animate-spin text-amber-500" />
             </div>
          ) : error ? (
            <div className="text-center text-red-400 py-20">
              <p className="text-xl">{error}</p>
              <Button onClick={() => window.location.reload()} variant="outline" className="mt-4 border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black">
                Réessayer
              </Button>
            </div>
          ) : blogPosts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-stone-400 text-xl mb-6">Aucun article n'a encore été publié.</p>
              <Link to={`/${language}`}>
                <Button className="bg-amber-600 hover:bg-amber-700 text-white">Retour à l'accueil</Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.map((post, idx) => (
                <motion.article key={post.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="bg-stone-800/50 backdrop-blur-sm rounded-xl overflow-hidden shadow-xl hover:shadow-amber-900/20 border border-stone-700/50 transition-all duration-300 flex flex-col h-full group">
                  <Link to={`/${language}/blog/${post.id}`} className="block overflow-hidden h-48 relative">
                    <img src={post.image_url || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=800'} alt={post.title} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
                  </Link>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center text-xs font-medium text-amber-500 mb-3 uppercase tracking-wider">
                      <Calendar className="h-3 w-3 mr-2" />
                      {formatDate(post.created_at)}
                    </div>

                    <h2 className="text-2xl font-serif text-white mb-3 group-hover:text-amber-400 transition-colors line-clamp-2 leading-tight">
                       <Link to={`/${language}/blog/${post.id}`}>{post.title}</Link>
                    </h2>

                    <p className="text-stone-400 mb-6 line-clamp-3 flex-grow text-sm leading-relaxed">
                      {post.excerpt}
                    </p>

                    <div className="mt-auto pt-4 border-t border-stone-700/50">
                      <Link to={`/${language}/blog/${post.id}`}>
                        <Button variant="ghost" className="w-full justify-between text-stone-300 hover:text-amber-400 hover:bg-stone-700/50 group-hover/btn:translate-x-1">
                          Lire l'article
                          <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default BlogPage;
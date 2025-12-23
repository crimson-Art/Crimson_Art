import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ArrowLeft, Loader2, Share2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getBlogPostById } from '@/api/blogApi';
import { useToast } from '@/components/ui/use-toast';
import DOMPurify from 'isomorphic-dompurify';
import { useLanguage } from '@/contexts/LanguageContext';

const BlogPostPage = () => {
  const { id } = useParams();
  const { language } = useLanguage();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        const { data, error } = await getBlogPostById(id);
        if (error || !data) {
          setError('Article non trouvé.');
          toast({
            title: 'Erreur',
            description: "Impossible de charger l'article demandé.",
            variant: 'destructive',
          });
        } else {
          setPost(data);
        }
      } catch (err) {
        console.error(err);
        setError('Erreur inattendue.');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, toast]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', options);
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.excerpt,
        url: url,
      }).catch((err) => console.log('Error sharing', err));
    } else {
      navigator.clipboard.writeText(url);
      toast({
        title: 'Lien copié',
        description: "L'adresse de l'article a été copiée dans le presse-papier.",
      });
    }
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-stone-900">
        <Loader2 className="h-16 w-16 animate-spin text-amber-500" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="pt-20 min-h-screen flex flex-col items-center justify-center text-center p-6 bg-stone-900 text-white">
        <h2 className="text-3xl font-serif mb-4 text-red-400">Article introuvable</h2>
        <p className="text-stone-400 mb-8 max-w-md">L'article que vous recherchez n'existe pas ou a été déplacé.</p>
        <Link to={`/${language}/blog`}>
          <Button className="bg-amber-600 hover:bg-amber-700 text-white px-8">Retour au Journal</Button>
        </Link>
      </div>
    );
  }

  // Calculate read time
  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readTime = Math.ceil(wordCount / 200);
  
  return (
    <>
      <Helmet>
        <title>{post.title} - Blog Crimson_Art</title>
        <meta name="description" content={post.excerpt} />
      </Helmet>

      <div className="pt-20 min-h-screen bg-stone-900 text-white">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative h-[50vh] min-h-[400px] w-full overflow-hidden"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${post.image_url || 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=1600'})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-transparent" />
          
          <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 container mx-auto">
            <Link to={`/${language}/blog`} className="inline-flex items-center text-stone-300 hover:text-amber-400 transition-colors mb-6 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full text-sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au Journal
            </Link>
            
            <h1 className="text-4xl md:text-6xl font-bold gold-text font-serif mb-4 max-w-4xl drop-shadow-lg">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-sm md:text-base text-stone-300">
              <div className="flex items-center bg-black/30 backdrop-blur-sm px-3 py-1 rounded-md">
                <Calendar className="h-4 w-4 mr-2 text-amber-500" />
                <span className="capitalize">{formatDate(post.created_at)}</span>
              </div>
              <div className="flex items-center bg-black/30 backdrop-blur-sm px-3 py-1 rounded-md">
                <Clock className="h-4 w-4 mr-2 text-amber-500" />
                <span>{readTime} min de lecture</span>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Main Content */}
            <motion.article
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-8 lg:col-start-3"
            >
              <div className="text-xl md:text-2xl font-light leading-relaxed text-stone-200 mb-10 pl-6 border-l-4 border-amber-500/50 italic">
                {post.excerpt}
              </div>

              {post.content_html ? (
                <div 
                  className="prose prose-lg prose-invert max-w-none text-stone-300 prose-headings:font-serif prose-headings:text-amber-500 prose-a:text-amber-500 prose-img:rounded-xl prose-img:shadow-lg"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content_html) }}
                />
              ) : (
                <div className="prose prose-lg prose-invert max-w-none text-stone-300">
                  {post.content && post.content.split('\n').map((paragraph, idx) => (
                    paragraph.trim() !== '' && (
                      <p key={idx} className="mb-6 leading-loose text-lg text-stone-300/90">
                        {paragraph}
                      </p>
                    )
                  ))}
                </div>
              )}

              <div className="mt-16 pt-8 border-t border-stone-800 flex justify-between items-center">
                <p className="text-stone-500 text-sm">
                  Fin de l'article
                </p>
                <Button onClick={handleShare} variant="outline" className="border-stone-700 text-stone-300 hover:bg-stone-800 hover:text-amber-400">
                  <Share2 className="h-4 w-4 mr-2" />
                  Partager cet article
                </Button>
              </div>
            </motion.article>

          </div>
        </div>
      </div>
    </>
  );
};

export default BlogPostPage;